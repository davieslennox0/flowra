import { ethers } from "hardhat";

// Requires ARC_RPC_URL, DEPLOYER_PRIVATE_KEY, ARC_CHAIN_ID (hardhat.config.ts)
// and USDC_ADDRESS_ARC, LENDING_POOL_ADDRESS, USE_MOCK_YIELD (this script).
// Fetch USDC_ADDRESS_ARC from Circle docs and LENDING_POOL_ADDRESS from the
// Arc ecosystem page before running. If no lending protocol is live yet,
// leave LENDING_POOL_ADDRESS unset and USE_MOCK_YIELD=true.
async function main() {
  const usdcAddress = process.env.USDC_ADDRESS_ARC;
  if (!usdcAddress) {
    throw new Error("USDC_ADDRESS_ARC is not set — fetch it from Circle docs first");
  }
  const useMockYield = process.env.USE_MOCK_YIELD !== "false";
  const lendingPoolAddress = process.env.LENDING_POOL_ADDRESS || ethers.ZeroAddress;

  const [deployer] = await ethers.getSigners();
  console.log("Deploying with account:", deployer.address);

  const HandleRegistry = await ethers.getContractFactory("HandleRegistry");
  const registry = await HandleRegistry.deploy();
  await registry.waitForDeployment();
  console.log("HandleRegistry deployed to:", await registry.getAddress());

  const PaymentRouter = await ethers.getContractFactory("PaymentRouter");
  const router = await PaymentRouter.deploy(usdcAddress, await registry.getAddress());
  await router.waitForDeployment();
  console.log("PaymentRouter deployed to:", await router.getAddress());

  const FlowraSavings = await ethers.getContractFactory("FlowraSavings");
  const savings = await FlowraSavings.deploy(usdcAddress, lendingPoolAddress, useMockYield);
  await savings.waitForDeployment();
  console.log("FlowraSavings deployed to:", await savings.getAddress());

  console.log("\nPaste these into .env / lib/arc.ts:");
  console.log("HANDLE_REGISTRY_ADDRESS=", await registry.getAddress());
  console.log("PAYMENT_ROUTER_ADDRESS=", await router.getAddress());
  console.log("SAVINGS_ADDRESS=", await savings.getAddress());
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
