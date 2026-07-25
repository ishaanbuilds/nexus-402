import { ethers } from "hardhat";

async function main() {
  const [deployer] = await ethers.getSigners();
  console.log("Deploying contracts with the account:", deployer.address);

  // 1. Deploy Mock USDC
  const MockUSDC = await ethers.getContractFactory("MockUSDC");
  const mockUSDC = await MockUSDC.deploy();
  await mockUSDC.waitForDeployment();
  const usdcAddress = await mockUSDC.getAddress();
  console.log(`MockUSDC deployed to: ${usdcAddress}`);

  // 2. Deploy Mock Yield Vault
  const MockYieldVault = await ethers.getContractFactory("MockYieldVault");
  const mockYieldVault = await MockYieldVault.deploy(usdcAddress);
  await mockYieldVault.waitForDeployment();
  const yieldVaultAddress = await mockYieldVault.getAddress();
  console.log(`MockYieldVault deployed to: ${yieldVaultAddress}`);

  // 3. Deploy YieldVault (Nexus-402 main contract)
  const YieldVault = await ethers.getContractFactory("YieldVault");
  const yieldVault = await YieldVault.deploy(usdcAddress, yieldVaultAddress);
  await yieldVault.waitForDeployment();
  const nexusVaultAddress = await yieldVault.getAddress();
  console.log(`Nexus-402 YieldVault deployed to: ${nexusVaultAddress}`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
