// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import {ERC20} from "@openzeppelin/contracts/token/ERC20/ERC20.sol";

/// @notice Freely mintable mock stablecoin for the GIWA Sepolia testnet demo only.
/// @dev NOT the production asset — the real stablecoin choice (bridge an existing
///      token vs. issue our own) is still an open decision. This exists purely so
///      the VerifiedTransferRouter demo doesn't depend on that decision being made first.
contract DemoUSD is ERC20 {
    constructor() ERC20("Homeward Demo USD", "hUSD") {}

    function mint(address to, uint256 amount) external {
        _mint(to, amount);
    }
}
