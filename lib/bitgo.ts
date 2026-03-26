/* eslint-disable @typescript-eslint/no-explicit-any -- BitGo SDK is loaded dynamically without full typings */
// Lazy-load BitGo SDK at runtime to avoid bundling WASM (wasmer) during Next build.
async function loadBitGo(): Promise<any> {
  try {
    const runtimeRequire: NodeRequire = new Function('return require')();
    const sdk: any = runtimeRequire('@bitgo/sdk-api');
    return sdk.BitGoAPI || sdk.BitGo || sdk.default;
  } catch (e) {
    throw new Error('Unable to load BitGo SDK at runtime: ' + String(e));
  }
}

function canUseRuntimeRequire(): boolean {
  // In some Next runtimes (or after bundling), `require` won't exist.
  // If that's the case, we should treat BitGo as unavailable and remain in demo.
  try {
    // eslint-disable-next-line no-new-func
    const req = new Function('return typeof require === "function" ? require : null')();
    return typeof req === 'function';
  } catch {
    return false;
  }
}

function isNodeRuntime(): boolean {
  // Next can run route handlers in nodejs or edge runtimes.
  // BitGo SDK requires Node APIs. If we're not in Node, never attempt it.
  return typeof process !== 'undefined' && Boolean((process as any).versions?.node);
}

function accessToken(): string | undefined {
  return process.env.BITGO_ACCESS_TOKEN || process.env.BITGO_API_KEY;
}

export type WalletContext = {
  id: string;
  label?: string;
  coin?: string;
  balance?: string;
  spendable?: string;
  confirmed?: string;
  source: 'bitgo' | 'seed';
  demo?: {
    displayBalance?: string;
    assets?: { symbol: string; name: string; amount: number; usd: number }[];
    recentActivity?: { title: string; subtitle: string; amountUsd: number; direction: 'in' | 'out'; when: string }[];
  };
};

const seededWallet: WalletContext = {
  id: '69c31aea0745dcd84353eb6a9877ce57',
  label: 'Primary Wallet',
  coin: process.env.BITGO_COIN || 'teth',
  balance: '500000000',
  spendable: '500000000',
  confirmed: '500000000',
  source: 'seed',
  demo: {
    displayBalance: '$500.00',
    assets: [
      { symbol: 'USDC', name: 'USD Coin', amount: 500, usd: 500 },
      { symbol: 'ETH', name: 'Ethereum', amount: 0.08, usd: 240 },
      { symbol: 'BTC', name: 'Bitcoin', amount: 0.002, usd: 140 },
    ],
    recentActivity: [
      { title: 'Deposit', subtitle: 'From Coinbase', amountUsd: 250, direction: 'in', when: '2d ago' },
      { title: 'Swap', subtitle: 'USDC → ETH', amountUsd: 100, direction: 'out', when: '5d ago' },
      { title: 'Yield', subtitle: 'Stable yield accrual', amountUsd: 3.2, direction: 'in', when: '7d ago' },
    ],
  },
};

async function resolveWalletId(bitgo: any, coin: string, explicitId: string | undefined): Promise<string | null> {
  if (explicitId) return explicitId;
  try {
    const { wallets } = await bitgo.coin(coin).wallets().list({ limit: 10, getbalances: true });
    const first = wallets?.[0];
    return first?.id?.() ?? null;
  } catch {
    return null;
  }
}

export async function getWalletContext(): Promise<WalletContext> {
  const token = accessToken();
  const env = (process.env.BITGO_ENV as string) || 'test';
  const coin = process.env.BITGO_COIN || 'teth';
  const configuredWalletId = process.env.BITGO_WALLET_ID;

  // Hard demo mode toggle: when explicitly enabled, never attempt live BitGo.
  if (process.env.BITGO_DEMO_MODE === 'true') {
    return seededWallet;
  }

  if (!token) {
    return seededWallet;
  }

  // BitGo requires Node runtime + a CommonJS loader.
  // If unavailable, stay in demo mode and avoid noisy error logs.
  if (!isNodeRuntime() || !canUseRuntimeRequire()) {
    return seededWallet;
  }

  try {
    const BitGo = await loadBitGo();
    const bitgo = new BitGo({ env, accessToken: token });
    const walletId = await resolveWalletId(bitgo, coin, configuredWalletId);
    if (!walletId) {
      console.error('BitGo: no wallet found for coin', coin);
      return seededWallet;
    }

    const wallet = await bitgo.coin(coin).wallets().get({ id: walletId });

    const balance = wallet.balance?.toString?.() ?? wallet.balance;
    const spendable = (wallet as any).spendableBalance?.toString?.() ?? (wallet as any).spendableBalance;
    const confirmed = (wallet as any).confirmedBalance?.toString?.() ?? (wallet as any).confirmedBalance;

    return {
      id: wallet.id() || walletId,
      label: (wallet as any).label || 'BitGo Wallet',
      coin,
      balance: String(balance ?? '0'),
      spendable: String(spendable ?? '0'),
      confirmed: String(confirmed ?? '0'),
      source: 'bitgo',
    };
  } catch (err) {
    // Even with real env vars, we never want demo UX to break.
    // BitGo SDK can pull in WASM (wasmer) paths that don't bundle cleanly.
    console.error('BitGo error, falling back to seeded wallet', err);
    return seededWallet;
  }
}
