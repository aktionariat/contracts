import { writeFileSync } from "fs";
import { Interface } from "ethers";
import { connection, ethers, provider } from "../test/TestBase.ts";
import { setBalance } from "./helpers/setBalance.ts";
import { getImpersonatedSigner } from "./helpers/getImpersonatedSigner.ts";

// Simulates the cancellation of AKS and DAKS with ERC20Cancelled on a fork of mainnet and writes all emitted events to
// a file, for example to test how a backend reacts to them. Nothing is sent to the real network.
//
// Usage: npx hardhat run scripts/simulateCancellation.ts

const OUTPUT = "scripts/data/cancellation-events.json";
const AKS = "0xcB58EC733Ab0d96216B048bf7C3209d6c184D7c3";
const DAKS = "0x6f38e0f1a73c96cB3f42598613EA3474F09cB200";
const NEW_BASE = "0x4ff9078bB1C85374421C9a00F83C56Ad12e819fD"; // the new Shares
const SUCCESSOR = "0xcfC7a2c27031904059296F75920353EAE751D6F8"; // the new SharesUnderAgreement
const DEPLOYER = "0x9141e6Ba33e1912aC3FB93160a2874e83BecEace"; // see deployERC20Cancelled.ts
const CANCELLED = "0x0f3563c696f734683bc0ea306B1944E3d5A99100"; // the first contract created by the deployer
const MESSAGE = `AKS and DAKS have been cancelled. They are replaced by the new share token ${NEW_BASE} and the new token under the shareholder agreement ${SUCCESSOR}.`; // draft

// The holders that take part in the cancellation. Their existing balances are read from the chain.
const PARTICIPANTS = [
  "0x7497493f6259e2b34d2b8dabbfde5a85870c88fb",
];

// Before the cancellation, additional shares are tokenized and wrapped into DAKS for the participants. Set the amounts
// to zero once that has happened on mainnet.
const MINT_AMOUNTS = [700000n];

const ABI = [
  "function owner() view returns (address)",
  "function transferOwnership(address)",
  "function totalSupply() view returns (uint256)",
  "function balanceOf(address) view returns (uint256)",
  "function approve(address, uint256) returns (bool)",
  "function mintAndCall(address shareholder, address callee, uint256 amount, bytes data)",
];
const EVENTS = new Interface([
  "event Transfer(address indexed from, address indexed to, uint256 value)",
  "event Approval(address indexed owner, address indexed spender, uint256 value)",
  "event OwnershipTransferred(address indexed previousOwner, address indexed newOwner)",
  "event Announcement(string message)",
  "event MigrationSucceeded(address newContractAddress)",
  "event Cancellation(address token, address base, address successor)",
]);

const forkBlock = await ethers.provider.getBlockNumber();
const aks = new ethers.Contract(AKS, ABI, ethers.provider);
const daks = new ethers.Contract(DAKS, ABI, ethers.provider);
const names: Record<string, string> = { [AKS.toLowerCase()]: "AKS", [DAKS.toLowerCase()]: "DAKS" };
const preparation: object[] = [];
const transactions: object[] = [];

// Adds the transaction with its logs as returned by the node, plus the decoded event for readability.
async function record(step: string, hash: string, list: object[] = transactions) {
  const receipt: any = await provider.request({ method: "eth_getTransactionReceipt", params: [hash] });
  if (receipt.status !== "0x1") throw new Error(`${step} failed`);
  const block = await ethers.provider.getBlock(Number(receipt.blockNumber));
  const logs = receipt.logs.map((log: any) => {
    const parsed = EVENTS.parseLog(log);
    if (parsed === null) throw new Error(`Unknown event ${log.topics[0]} from ${log.address}`);
    const args = Object.fromEntries(parsed.fragment.inputs.map((input, i) => [input.name, String(parsed.args[i])]));
    return { ...log, decoded: { contract: names[log.address.toLowerCase()], event: parsed.name, args } };
  });
  list.push({
    step, hash, from: receipt.from, to: receipt.to, blockNumber: Number(receipt.blockNumber), timestamp: block!.timestamp, logs
  });
}

const issuer = await getImpersonatedSigner(await aks.owner(), connection);
await setBalance(issuer.address, ethers.parseEther("10"));

async function impersonate(holder: string) {
  await setBalance(holder, ethers.parseEther("10"));
  return await getImpersonatedSigner(holder, connection);
}

for (let i = 0; i < PARTICIPANTS.length; i++) {
  if (MINT_AMOUNTS[i] === 0n) continue;
  const tx = await (aks.connect(issuer) as any).mintAndCall(PARTICIPANTS[i], DAKS, MINT_AMOUNTS[i], "0x");
  await record("Issuer tokenizes additional shares as DAKS", tx.hash, preparation);
}

const supply: bigint = await daks.totalSupply();
let collected = 0n;
for (const participant of PARTICIPANTS) {
  collected += await daks.balanceOf(participant);
}

// Use the contract if it is deployed already, otherwise simulate the deployment.
if (await ethers.provider.getCode(CANCELLED) === "0x") {
  const factory = await ethers.getContractFactory("ERC20Cancelled", await impersonate(DEPLOYER));
  const deployment: any = await factory.deploy(DAKS, SUCCESSOR);
  await deployment.waitForDeployment();
  if (await deployment.getAddress() !== CANCELLED) throw new Error("Unexpected address of ERC20Cancelled");
  await record("Deploy ERC20Cancelled", deployment.deploymentTransaction().hash);
}
const cancelled: any = await ethers.getContractAt("ERC20Cancelled", CANCELLED);
if (await cancelled.successor() !== SUCCESSOR) throw new Error("Unexpected successor");
const address = CANCELLED;
names[address.toLowerCase()] = "ERC20Cancelled";

const participants: object[] = [];
for (const participant of PARTICIPANTS) {
  const balance: bigint = await daks.balanceOf(participant);
  const tx = await (daks.connect(await impersonate(participant)) as any).approve(address, balance);
  await record("Participant approves ERC20Cancelled", tx.hash);
  participants.push({ address: ethers.getAddress(participant), balance: String(balance) });
}

const ownership = await (aks.connect(issuer) as any).transferOwnership(address);
await record("Issuer transfers ownership of AKS to ERC20Cancelled", ownership.hash);

const burn = await cancelled.connect(issuer).cancelOldTokens(PARTICIPANTS, 0n, MESSAGE);
await record("Issuer calls cancelOldTokens", burn.hash);

if (await aks.totalSupply() !== 0n) throw new Error("There are AKS left");

writeFileSync(OUTPUT, JSON.stringify({
  description: "SIMULATED events of the cancellation of AKS and DAKS on a fork of mainnet. None of this happened on the real chain.",
  chainId: 1,
  forkBlock,
  contracts: { AKS, DAKS, ERC20Cancelled: address },
  supplyBefore: String(supply), // after the preparation
  collected: String(collected),
  participants, // with their balances right before the cancellation
  preparation,
  transactions,
}, null, 2) + "\n");
console.log(`Wrote the events of ${transactions.length} transactions to ${OUTPUT}`);
