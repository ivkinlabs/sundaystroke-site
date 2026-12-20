import { describe, expect, it } from 'vitest';
import { APP_PRICING, cheapestPerMonth, formatUsd, monthlyEquivalent, planSummary, priceRows, trialText, yearlyCost } from './pricing';
import { PRICING_FAQS, planChoices, pricingAnswer, savingSentence, trialSentence } from './pricingCopy';

describe('pricing math', () => {
  it('turns each plan into a monthly and a yearly cost', () => {
    const [yearly, sixMonths, weekly] = APP_PRICING.tracer.plans;
    if (yearly === undefined || sixMonths === undefined || weekly === undefined) throw new Error('Tracer needs three plans');
    expect(monthlyEquivalent(yearly)).toBe(3.33);
    expect(monthlyEquivalent(sixMonths)).toBe(4.17);
    expect(monthlyEquivalent(weekly)).toBe(21.62);
    expect(yearlyCost(weekly)).toBe(259.48);
  });

  it('picks the plan with the lowest monthly cost', () => {
    expect(cheapestPerMonth(APP_PRICING.tracer).period).toBe('P1Y');
    expect(cheapestPerMonth(APP_PRICING.golfGps).period).toBe('P1Y');
  });

  it('works out the saving of the cheapest plan against the priciest', () => {
    expect(savingSentence(APP_PRICING.tracer)).toBe('That is 85% less than a year on the weekly plan.');
    expect(savingSentence(APP_PRICING.golfGps)).toBe('That is 50% less than a year on the monthly plan.');
  });

  it('names the plans and trials from the data', () => {
    expect(planChoices(APP_PRICING.tracer)).toBe('a yearly, 6-month or weekly plan');
    expect(planChoices(APP_PRICING.golfGps)).toBe('a yearly or monthly plan');
    expect(trialSentence(APP_PRICING.tracer)).toBe('The yearly plan starts with a 7-day free trial. The other plans have none.');
    expect(trialSentence(APP_PRICING.golfGps)).toBe('Any free trial is shown in the app before you buy.');
  });

  it('writes prices and trials the way a reader says them', () => {
    expect(formatUsd(4.99)).toBe('$4.99');
    expect(formatUsd(0)).toBe('$0.00');
    expect(trialText({ kind: 'days', days: 7 })).toBe('7-day free trial');
    const [yearly] = APP_PRICING.tracer.plans;
    if (yearly === undefined) throw new Error('Tracer needs a yearly plan');
    expect(planSummary(yearly)).toBe('$39.99 a year with a 7-day free trial');
  });
});

describe('price rows', () => {
  it('gives a Tracer plan its cost per week, month and year and when it first charges', () => {
    const yearly = priceRows(APP_PRICING.tracer).find((row) => row.plan === 'Premium Yearly');
    expect(yearly).toMatchObject({ perWeek: '$0.77', perMonth: '$3.33', perYear: '$39.99', firstCharge: 'After the 7-day free trial' });
    const weekly = priceRows(APP_PRICING.tracer).find((row) => row.plan === 'Premium Weekly');
    expect(weekly).toMatchObject({ perWeek: '$4.99', perYear: '$259.48', firstCharge: 'At purchase' });
  });

  it('starts Golf GPS with a free row that never charges', () => {
    const [free, , monthly] = priceRows(APP_PRICING.golfGps);
    expect(free).toMatchObject({ plan: 'Free', perWeek: '$0.00', perMonth: '$0.00', perYear: '$0.00', firstCharge: 'Never' });
    expect(monthly).toMatchObject({ perWeek: '$1.15', perYear: '$59.88', firstCharge: 'At purchase, or after any trial the app shows' });
  });
});

describe('pricing copy', () => {
  it('names every Tracer price in one sentence', () => {
    expect(pricingAnswer(APP_PRICING.tracer)).toBe(
      'SundayStroke Tracer is free to download. Premium costs $39.99 a year with a 7-day free trial, $24.99 for 6 months or $4.99 a week on the US App Store, checked on 20 December 2026.',
    );
  });

  it('never claims a Golf GPS Pro trial the listing does not state', () => {
    expect(pricingAnswer(APP_PRICING.golfGps)).not.toMatch(/trial/i);
  });

  it('keeps the questions unique', () => {
    const questions = PRICING_FAQS.map((faq) => faq.question);
    expect(new Set(questions).size).toBe(questions.length);
  });
});
