import { describe, expect, it } from 'vitest';
import { macCheckout } from './macCheckout';

const USER: string = 'Xk3pQ9vLm2TzR8aB4cD7eF1gH5';

describe('macCheckout', () => {
  it('opens the sandbox Pro price for the signed-in Mac user', () => {
    const checkout = macCheckout(`?environment=sandbox&customer_user_id=${USER}`);
    expect(checkout?.customerUserID).toBe(USER);
    expect(checkout?.setup.environment).toBe('sandbox');
    expect(checkout?.setup.proPriceID).toBe('pri_01mb35940hcm9ygzty355eq1jg');
    expect(checkout?.setup.clientToken.startsWith('test_')).toBe(true);
  });

  it('offers no live checkout until Paddle has verified the account', () => {
    expect(macCheckout(`?environment=live&customer_user_id=${USER}`)).toBeNull();
    expect(macCheckout(`?environment=production&customer_user_id=${USER}`)).toBeNull();
  });

  it('refuses a checkout that would not reach an Adapty profile', () => {
    expect(macCheckout('?environment=sandbox')).toBeNull();
    expect(macCheckout('?environment=sandbox&customer_user_id=')).toBeNull();
    expect(macCheckout('?environment=sandbox&customer_user_id=a%20b%22%3Cscript%3E')).toBeNull();
  });

  it('ignores a property name passed as the environment', () => {
    expect(macCheckout(`?environment=toString&customer_user_id=${USER}`)).toBeNull();
    expect(macCheckout(`?environment=__proto__&customer_user_id=${USER}`)).toBeNull();
  });
});
