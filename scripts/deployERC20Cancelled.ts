import hre from "hardhat";

// Deploys ERC20Cancelled for DAKS. This must be the first transaction of the deployment account, so the contract ends
// up at the expected address.
//
// Dry run on a fork: npx hardhat run scripts/deployERC20Cancelled.ts
// Real deployment:   npx hardhat run scripts/deployERC20Cancelled.ts --network mainnet

const DEPLOYER = "0x9141e6Ba33e1912aC3FB93160a2874e83BecEace";
const EXPECTED = "0x0f3563c696f734683bc0ea306B1944E3d5A99100";
const DAKS = "0x6f38e0f1a73c96cB3f42598613EA3474F09cB200";
const AKS = "0xcB58EC733Ab0d96216B048bf7C3209d6c184D7c3";
const ISSUER = "0x4Fd9DbA1d53B7E6cC933a2Fdd12B1c012a0654F6"; // current owner of AKS, gets the ownership back
const SUCCESSOR = "0xcfC7a2c27031904059296F75920353EAE751D6F8"; // the new SharesUnderAgreement

function check(name: string, actual: unknown, expected: unknown) {
  if (actual !== expected) throw new Error(`${name} is ${actual}, but should be ${expected}`);
  console.log(`${name}: ${actual}`);
}

const { ethers } = await hre.network.connect();
const [deployer] = await ethers.getSigners();
check("Chain", (await ethers.provider.getNetwork()).chainId, 1n);
check("Deployer", deployer.address, DEPLOYER);
check("Nonce", await ethers.provider.getTransactionCount(DEPLOYER, "pending"), 0);
check("Owner of AKS", await new ethers.Contract(AKS, ["function owner() view returns (address)"], ethers.provider).owner(), ISSUER);

const factory = await ethers.getContractFactory("ERC20Cancelled", deployer);
const gas = await ethers.provider.estimateGas({ ...await factory.getDeployTransaction(DAKS, SUCCESSOR), from: DEPLOYER });
console.log(`Estimated gas: ${gas}, balance: ${ethers.formatEther(await ethers.provider.getBalance(DEPLOYER))} ETH`);

const cancelled: any = await factory.deploy(DAKS, SUCCESSOR);
console.log(`Transaction: ${cancelled.deploymentTransaction().hash}`);
await cancelled.waitForDeployment();

check("Address", await cancelled.getAddress(), EXPECTED);
check("SHA", await cancelled.SHA(), DAKS);
check("BASE", await cancelled.BASE(), AKS);
check("successor", await cancelled.successor(), SUCCESSOR);
check("issuer", await cancelled.issuer(), ISSUER);
check("originalOracle", await cancelled.originalOracle(), ethers.ZeroAddress);
check("symbol", await cancelled.symbol(), "CAKS");
