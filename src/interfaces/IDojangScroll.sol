// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

/// @notice GIWA's Dojang identity attestation registry.
/// @dev Verbatim interface from https://docs.giwa.io/giwa-ecosystem/dojang/verified-address
interface IDojangScroll {
    function isVerified(address addr, bytes32 attesterId) external view returns (bool);
}
