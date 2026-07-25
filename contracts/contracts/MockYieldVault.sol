// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "@openzeppelin/contracts/token/ERC20/extensions/ERC4626.sol";
import "@openzeppelin/contracts/token/ERC20/ERC20.sol";

contract MockYieldVault is ERC4626 {
    constructor(IERC20 _asset) ERC4626(_asset) ERC20("Mock Yield Vault", "myUSDC") {}
    
    // In a real environment, yield is accumulated organically.
    // For a mock, users can just send the underlying asset directly to this contract
    // to increase the total assets value, which increases share price.
}
