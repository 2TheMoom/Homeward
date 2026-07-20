// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import {IERC20} from "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import {SafeERC20} from "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";

import {IDojangScroll} from "./interfaces/IDojangScroll.sol";

/// @title VerifiedTransferRouter
/// @notice Routes an ERC-20 transfer from a Dojang-verified sender to a recipient,
///         with no custody at any point — this contract never holds a balance.
/// @dev Security model: no custody ever, fail closed on any verification ambiguity,
///      immutable (no admin, no pause, no upgrade path). See project security model
///      doc for the full threat model this contract is designed against.
contract VerifiedTransferRouter {
    using SafeERC20 for IERC20;

    /// @dev GIWA Sepolia DojangScroll / OnchainVerifier address.
    ///      https://docs.giwa.io/giwa-ecosystem/dojang/contracts
    IDojangScroll public immutable verifier;

    /// @dev keccak256("dojang.dojangattesterids.upbitkorea") — Upbit Korea's Dojang attester ID.
    bytes32 public immutable attesterId;

    error NotVerified(address sender);
    error ZeroAddress();
    error ZeroAmount();

    event Sent(
        address indexed from,
        address indexed to,
        address indexed token,
        uint256 amount,
        bytes32 memo
    );

    constructor(IDojangScroll _verifier, bytes32 _attesterId) {
        if (address(_verifier) == address(0)) revert ZeroAddress();
        verifier = _verifier;
        attesterId = _attesterId;
    }

    /// @notice Send `amount` of `token` from the caller to `to`, gated on the
    ///         caller holding a live Dojang Verified Address attestation.
    /// @dev Fails closed: any revert or false result from the verifier call
    ///      reverts this function. Funds move directly sender -> recipient
    ///      via transferFrom; this contract's balance is never touched.
    /// @param memo Opaque, caller-supplied tag (e.g. a hash of an off-chain
    ///        remittance reference) surfaced in the Sent event for indexing.
    function send(IERC20 token, address to, uint256 amount, bytes32 memo) external {
        if (!verifier.isVerified(msg.sender, attesterId)) revert NotVerified(msg.sender);
        if (to == address(0)) revert ZeroAddress();
        if (amount == 0) revert ZeroAmount();

        token.safeTransferFrom(msg.sender, to, amount);

        emit Sent(msg.sender, to, address(token), amount, memo);
    }
}
