// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import {Test} from "forge-std/Test.sol";
import {IERC20} from "@openzeppelin/contracts/token/ERC20/IERC20.sol";

import {VerifiedTransferRouter} from "../src/VerifiedTransferRouter.sol";
import {IDojangScroll} from "../src/interfaces/IDojangScroll.sol";
import {DemoUSD} from "../src/mocks/DemoUSD.sol";

/// @dev Local stand-in for GIWA's live DojangScroll — lets us test both the
///      verified and unverified paths without a testnet fork.
contract MockDojangScroll is IDojangScroll {
    mapping(address => mapping(bytes32 => bool)) public verified;

    function setVerified(address addr, bytes32 attesterId, bool status) external {
        verified[addr][attesterId] = status;
    }

    function isVerified(address addr, bytes32 attesterId) external view returns (bool) {
        return verified[addr][attesterId];
    }
}

contract VerifiedTransferRouterTest is Test {
    bytes32 constant ATTESTER_ID = keccak256("dojang.dojangattesterids.upbitkorea");

    MockDojangScroll verifier;
    VerifiedTransferRouter router;
    DemoUSD token;

    address sender = makeAddr("sender");
    address recipient = makeAddr("recipient");

    function setUp() public {
        verifier = new MockDojangScroll();
        router = new VerifiedTransferRouter(verifier, ATTESTER_ID);
        token = new DemoUSD();

        token.mint(sender, 1_000e18);
        vm.prank(sender);
        token.approve(address(router), type(uint256).max);
    }

    function test_RevertsWhenSenderNotVerified() public {
        vm.prank(sender);
        vm.expectRevert(abi.encodeWithSelector(VerifiedTransferRouter.NotVerified.selector, sender));
        router.send(IERC20(address(token)), recipient, 100e18, bytes32("ref-1"));
    }

    function test_SendsWhenSenderVerified() public {
        verifier.setVerified(sender, ATTESTER_ID, true);

        vm.prank(sender);
        vm.expectEmit(true, true, true, true);
        emit VerifiedTransferRouter.Sent(sender, recipient, address(token), 100e18, bytes32("ref-1"));
        router.send(IERC20(address(token)), recipient, 100e18, bytes32("ref-1"));

        assertEq(token.balanceOf(recipient), 100e18);
        assertEq(token.balanceOf(sender), 900e18);
    }

    function test_RouterNeverHoldsABalance() public {
        verifier.setVerified(sender, ATTESTER_ID, true);

        vm.prank(sender);
        router.send(IERC20(address(token)), recipient, 100e18, bytes32("ref-1"));

        assertEq(token.balanceOf(address(router)), 0);
    }

    function test_RevertsOnZeroAmount() public {
        verifier.setVerified(sender, ATTESTER_ID, true);

        vm.prank(sender);
        vm.expectRevert(VerifiedTransferRouter.ZeroAmount.selector);
        router.send(IERC20(address(token)), recipient, 0, bytes32("ref-1"));
    }

    function test_RevertsOnZeroAddressRecipient() public {
        verifier.setVerified(sender, ATTESTER_ID, true);

        vm.prank(sender);
        vm.expectRevert(VerifiedTransferRouter.ZeroAddress.selector);
        router.send(IERC20(address(token)), address(0), 100e18, bytes32("ref-1"));
    }

    function test_RevertsIfVerificationRevoked() public {
        verifier.setVerified(sender, ATTESTER_ID, true);
        verifier.setVerified(sender, ATTESTER_ID, false);

        vm.prank(sender);
        vm.expectRevert(abi.encodeWithSelector(VerifiedTransferRouter.NotVerified.selector, sender));
        router.send(IERC20(address(token)), recipient, 100e18, bytes32("ref-1"));
    }
}
