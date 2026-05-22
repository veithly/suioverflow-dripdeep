module dripdeep_core::strategy {
    use std::string::{Self, String};
    use sui::event;

    public struct Strategy has key, store {
        id: UID,
        owner: address,
        asset_id: String,
        interval: String,
        condition: String,
        amount_usd: u64,
        activated_at_ms: u64,
    }

    public struct StrategyActivated has copy, drop {
        strategy_id: ID,
        owner: address,
        amount_usd: u64,
    }

    public entry fun activate(
        asset_id: vector<u8>,
        interval: vector<u8>,
        condition: vector<u8>,
        amount_usd: u64,
        clock: &sui::clock::Clock,
        ctx: &mut TxContext,
    ) {
        let owner = tx_context::sender(ctx);
        let strategy = Strategy {
            id: object::new(ctx),
            owner,
            asset_id: string::utf8(asset_id),
            interval: string::utf8(interval),
            condition: string::utf8(condition),
            amount_usd,
            activated_at_ms: sui::clock::timestamp_ms(clock),
        };
        let strategy_id = object::id(&strategy);
        event::emit(StrategyActivated { strategy_id, owner, amount_usd });
        transfer::public_transfer(strategy, owner);
    }
}
