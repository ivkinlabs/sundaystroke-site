export const MAC_CHECKOUT_PATH: string = '/mac/checkout/';

export type PaddleEnvironment = 'sandbox';

export interface PaddleSetup {
  environment: PaddleEnvironment;
  clientToken: string;
  proPriceID: string;
}

export interface MacCheckout {
  setup: PaddleSetup;
  customerUserID: string;
}

export const PADDLE_SETUPS: Record<PaddleEnvironment, PaddleSetup> = {
  sandbox: {
    environment: 'sandbox',
    clientToken: 'test_b094717a387418f7c503def1c4f',
    proPriceID: 'pri_01mb35940hcm9ygzty355eq1jg',
  },
};

const USER_ID: RegExp = /^[A-Za-z0-9]{20,128}$/;

function isEnvironment(value: string): value is PaddleEnvironment {
  return Object.hasOwn(PADDLE_SETUPS, value);
}

export function macCheckout(search: string): MacCheckout | null {
  const query: URLSearchParams = new URLSearchParams(search);
  const environment: string | null = query.get('environment');
  const customerUserID: string | null = query.get('customer_user_id');
  if (environment === null || !isEnvironment(environment)) return null;
  if (customerUserID === null || !USER_ID.test(customerUserID)) return null;
  return { setup: PADDLE_SETUPS[environment], customerUserID };
}
