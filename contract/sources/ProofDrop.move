/// ProofDrop — On-chain file integrity proofs on Aptos
///
/// Stores SHA-256 file hashes on-chain so anyone can verify a file's
/// integrity against a tamper-proof record.
module proofdrop::proof_store {
    use std::string::String;
    use std::signer;
    use aptos_framework::event;
    use aptos_framework::timestamp;
    use aptos_std::table::{Self, Table};

    /// Error: proof with this ID already exists
    const E_PROOF_EXISTS: u64 = 1;
    /// Error: proof not found
    const E_PROOF_NOT_FOUND: u64 = 2;
    /// Error: store not initialised
    const E_NOT_INITIALIZED: u64 = 3;

    /// A single proof record
    struct Proof has store, copy, drop {
        file_name: String,
        file_size: u64,
        hash: String,          // hex-encoded SHA-256
        timestamp: u64,        // on-chain timestamp (microseconds)
        owner: address,
    }

    /// Per-account proof store
    struct ProofStore has key {
        proofs: Table<String, Proof>,  // proof_id → Proof
        proof_count: u64,
    }

    /// Emitted when a new proof is stored
    #[event]
    struct ProofCreated has drop, store {
        proof_id: String,
        file_name: String,
        hash: String,
        owner: address,
        timestamp: u64,
    }

    /// Emitted on successful verification
    #[event]
    struct ProofVerified has drop, store {
        proof_id: String,
        hash: String,
        verified: bool,
        verifier: address,
    }

    /// Initialise the proof store for a user (called once automatically)
    fun init_store(account: &signer) {
        let store = ProofStore {
            proofs: table::new(),
            proof_count: 0,
        };
        move_to(account, store);
    }

    /// Store a proof on-chain.
    public entry fun store_proof(
        account: &signer,
        proof_id: String,
        file_name: String,
        file_size: u64,
        hash: String,
    ) acquires ProofStore {
        let addr = signer::address_of(account);

        // Auto-init if needed
        if (!exists<ProofStore>(addr)) {
            init_store(account);
        };

        let store = borrow_global_mut<ProofStore>(addr);
        assert!(!table::contains(&store.proofs, proof_id), E_PROOF_EXISTS);

        let now = timestamp::now_microseconds();

        let proof = Proof {
            file_name,
            file_size,
            hash,
            timestamp: now,
            owner: addr,
        };

        table::add(&mut store.proofs, proof_id, proof);
        store.proof_count = store.proof_count + 1;

        event::emit(ProofCreated {
            proof_id,
            file_name,
            hash,
            owner: addr,
            timestamp: now,
        });
    }

    /// Verify a proof on-chain. Emits a ProofVerified event.
    public entry fun verify_proof(
        account: &signer,
        owner: address,
        proof_id: String,
        hash: String,
    ) acquires ProofStore {
        assert!(exists<ProofStore>(owner), E_NOT_INITIALIZED);
        let store = borrow_global<ProofStore>(owner);
        assert!(table::contains(&store.proofs, proof_id), E_PROOF_NOT_FOUND);

        let proof = table::borrow(&store.proofs, proof_id);
        let verified = proof.hash == hash;

        event::emit(ProofVerified {
            proof_id,
            hash,
            verified,
            verifier: signer::address_of(account),
        });
    }

    // ── View functions ──────────────────────────────────────────

    #[view]
    /// Get the number of proofs stored by an account.
    public fun get_proof_count(owner: address): u64 acquires ProofStore {
        if (!exists<ProofStore>(owner)) { return 0 };
        borrow_global<ProofStore>(owner).proof_count
    }

    #[view]
    /// Get a single proof by ID.
    public fun get_proof(
        owner: address,
        proof_id: String,
    ): (String, u64, String, u64, address) acquires ProofStore {
        assert!(exists<ProofStore>(owner), E_NOT_INITIALIZED);
        let store = borrow_global<ProofStore>(owner);
        assert!(table::contains(&store.proofs, proof_id), E_PROOF_NOT_FOUND);
        let p = table::borrow(&store.proofs, proof_id);
        (p.file_name, p.file_size, p.hash, p.timestamp, p.owner)
    }

    #[view]
    /// Check if a hash matches a stored proof.
    public fun verify_hash(
        owner: address,
        proof_id: String,
        hash: String,
    ): bool acquires ProofStore {
        if (!exists<ProofStore>(owner)) { return false };
        let store = borrow_global<ProofStore>(owner);
        if (!table::contains(&store.proofs, proof_id)) { return false };
        let proof = table::borrow(&store.proofs, proof_id);
        proof.hash == hash
    }
}
