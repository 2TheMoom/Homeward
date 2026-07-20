// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import {Script, console} from "forge-std/Script.sol";

import {VerifiedTransferRouter} from "../src/VerifiedTransferRouter.sol";
import {IDojangScroll} from "../src/interfaces/IDojangScroll.sol";
import {DemoUSD} from "../src/mocks/DemoUSD.sol";

/// @notice Deploys the demo stablecoin and the VerifiedTransferRouter to GIWA Sepolia.
/// @dev Run with:
///   forge script script/Deploy.s.sol --rpc-url giwa_sepolia --broadcast --private-key $PRIVATE_KEY
contract Deploy is Script {
    // GIWA Sepolia DojangScroll / OnchainVerifier — confirmed verbatim from
    // https://docs.giwa.io/giwa-ecosystem/dojang/contracts and /verified-address
    address constant DOJANG_SCROLL = 0xd5077b67dcb56caC8b270C7788FC3E6ee03F17B9;

    // keccak256("dojang.dojangattesterids.upbitkorea")
    bytes32 constant UPBIT_KOREA_ATTESTER_ID =
        0xd99b42e778498aa3c9c1f6a012359130252780511687a35982e8e52735453034;

    function run() external {
        vm.startBroadcast();

        DemoUSD demoUSD = new DemoUSD();
        console.log("DemoUSD deployed at:", address(demoUSD));

        VerifiedTransferRouter router =
            new VerifiedTransferRouter(IDojangScroll(DOJANG_SCROLL), UPBIT_KOREA_ATTESTER_ID);
        console.log("VerifiedTransferRouter deployed at:", address(router));

        vm.stopBroadcast();
    }
}
