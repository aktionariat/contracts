const KEYS_TEMPLATE = {
    // DUMMY ACCOUNTS TO ENABLE COMPILATION, DO NOT USE OR SEND ETHER TO THESE!!!
    mnemonics: {
        default: "amount marine slide ugly weather pet couch muscle brain energy rare obscure",
        mainnet: "amount marine slide ugly weather pet couch muscle brain energy rare obscure",
        optimism: "amount marine slide ugly weather pet couch muscle brain energy rare obscure",
        polygon: "amount marine slide ugly weather pet couch muscle brain energy rare obscure",
        base: "amount marine slide ugly weather pet couch muscle brain energy rare obscure",
        robinhood: "amount marine slide ugly weather pet couch muscle brain energy rare obscure",
    },

    // Chainlink token administrator of the factory-deployed tokens. Its own seed, used for nothing else.
    chainlinkAdmin: {
        mnemonic: "amount marine slide ugly weather pet couch muscle brain energy rare obscure"
    },

    // Etherscan Keys by Network
    etherscan: {
        mainnet: "0x9186004a8121c27c9bdd465eab487e32bb8b9d0f3906305561e3ee086460d338",
        optimism: "0x9186004a8121c27c9bdd465eab487e32bb8b9d0f3906305561e3ee086460d338",
        polygon: "0x9186004a8121c27c9bdd465eab487e32bb8b9d0f3906305561e3ee086460d338",
        base: "0x9186004a8121c27c9bdd465eab487e32bb8b9d0f3906305561e3ee086460d338",
    },

    alchemy: {
        mainnet: "https://eth-mainnet.g.alchemy.com/v2/demo",
        optimism: "https://opt-mainnet.g.alchemy.com/v2/demo",
        polygon: "https://polygon-mainnet.g.alchemy.com/v2/demo",
        base: "https://base-mainnet.g.alchemy.com/v2/demo",
        // Not Alchemy: public Robinhood Chain RPC (rate limited), see https://docs.robinhood.com/chain/connecting
        robinhood: "https://rpc.mainnet.chain.robinhood.com"
    }
}

export default KEYS_TEMPLATE;