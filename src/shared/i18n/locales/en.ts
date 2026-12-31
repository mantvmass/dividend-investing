import { enTools } from './en-tools'
import type { Dictionary } from './th'

export const en: Dictionary = {
  ...enTools,
  common: {
    brand: 'The Dividend Ledger',
    brandLatin: 'บัญชีปันผล',
    tagline: 'Calculators and planning tools for stock and fund investors',
    nav: {
      home: 'Home',
      dividend: 'Dividend projection',
      dca: 'Goal & DCA',
      valuation: 'Yield & value',
      fire: 'Compound & FIRE',
      portfolio: 'Portfolio & calendar',
      average: 'Average cost',
      trade: 'Profit and position size',
      funds: 'Fund fees',
      withdraw: 'How long money lasts',
      tax: 'Stock tax (TH/US)',
      rebalance: 'Rebalance',
    },
    menu: {
      main: 'Main menu',
      all: 'All tools',
      groups: { dividend: 'Dividends', stocks: 'Stocks', plan: 'Funds and planning', portfolio: 'Portfolio' },
      short: { home: 'Home', dividend: 'Dividend', dca: 'DCA', portfolio: 'Portfolio', all: 'All' },
    },
    seeResults: 'See results',
    other: 'Other',
    lang: { label: 'Language', th: 'ไทย', en: 'English' },
    theme: { label: 'Theme', light: 'Light', dark: 'Dark' },
    repo: {
      label: 'Source',
      title: 'View this project on GitHub',
    },
    install: {
      action: 'Install app',
      title: 'Install as an app',
      description:
        'Add it to your home screen or desktop. It opens full screen like any other app, and every calculator keeps working offline.',
      close: 'Got it',
      ios: {
        title: 'iPhone and iPad (Safari)',
        steps: [
          'Open this page in Safari.',
          'Tap the share button, the square with an arrow, in the bottom bar.',
          'Scroll down and choose "Add to Home Screen".',
          'Tap "Add" in the top right.',
        ],
      },
      android: {
        title: 'Android (Chrome)',
        steps: [
          'Tap the three dot menu in the top right of the browser.',
          'Choose "Install app" or "Add to Home screen".',
          'Confirm, and the icon lands on your home screen.',
        ],
      },
      desktop: {
        title: 'Desktop (Chrome and Edge)',
        steps: [
          'Look at the address bar for the install icon, a screen with a down arrow.',
          'Click it and choose "Install".',
          'Or open the browser menu and choose "Install this site as an app".',
        ],
      },
    },
    actions: {
      reset: 'Reset',
      copyLink: 'Copy link',
      linkCopied: 'Copied',
      add: 'Add',
      save: 'Save',
      cancel: 'Cancel',
      delete: 'Delete',
      edit: 'Edit',
      loadSample: 'Load sample data',
      clearAll: 'Clear all',
      showTable: 'Show yearly table',
      hideTable: 'Hide table',
      showForm: 'Show',
      hideForm: 'Hide',
      exportData: 'Back up',
      importData: 'Import',
    },
    units: {
      years: 'years',
      yearsShort: 'yr',
      shares: 'shares',
    },
    sections: {
      assumptions: 'Assumptions',
      results: 'Results',
      details: 'Year by year',
      notes: 'Notes',
    },
    yes: 'Yes',
    no: 'No',
    target: 'Target',
    monthsShort: [
      'Jan',
      'Feb',
      'Mar',
      'Apr',
      'May',
      'Jun',
      'Jul',
      'Aug',
      'Sep',
      'Oct',
      'Nov',
      'Dec',
    ],
    disclaimer:
      'Every figure here is a projection from assumptions you typed in, not investment advice. Real returns depend on the stocks you hold, their payout policy, and your own tax situation.',
    footerNote: 'Everything runs in your browser. Nothing you type is sent anywhere.',
  },

  home: {
    lede: 'Type in your own numbers and see the answer straight away: dividends, single stocks, funds, retirement, and the portfolio you hold. No account needed.',
    toolsHeading: 'Tools',
    howHeading: 'Reading the numbers',
    open: 'Open tool',
    tools: {
      dividend: {
        title: 'Long-run dividend projection',
        blurb:
          'Enter capital, yield, growth and tax, then read portfolio value and dividend income year by year, with and without reinvestment.',
      },
      dca: {
        title: 'Income goal and DCA plan',
        blurb:
          'How much capital does your target monthly dividend need, and how much do you have to save each month to get there in time.',
      },
      valuation: {
        title: 'Yield and target price',
        blurb:
          'Dividend yield, yield on cost, payout ratio, a Gordon Growth fair value, and the price you would need to pay for the yield you want.',
      },
      fire: {
        title: 'Compounding and financial independence',
        blurb:
          'Watch compounding work year by year, and work out the portfolio that would cover your spending for good, inflation included.',
      },
      portfolio: {
        title: 'Portfolio and dividend calendar',
        blurb:
          'Record what you hold, see total annual dividends, position weights, yield on cost, and which months the cash arrives.',
      },
      average: {
        title: 'Average cost',
        blurb: 'Combine purchases into one cost, or find how many shares it takes to reach the cost you want.',
      },
      trade: {
        title: 'Profit and position size',
        blurb: 'Net profit after fees, the break-even price, and how many shares to buy with a capped loss.',
      },
      funds: {
        title: 'Fund fee comparison',
        blurb: 'What a small difference in fees does over the years, and the average yearly return.',
      },
      withdraw: {
        title: 'How long will the money last',
        blurb: 'When your savings run out at this rate of spending, and the most you can take each month.',
      },
      tax: {
        title: 'Tax on Thai and US stocks',
        blurb: 'What dividends and share sales cost in tax, worked out step by step with sources.',
      },
      rebalance: {
        title: 'Rebalance a portfolio',
        blurb: 'What to buy or sell to get back to your target mix, or where new money should go.',
      },
    },
    concepts: {
      yieldOnCost: {
        term: 'Yield on cost',
        body: 'This year’s dividend divided by what you actually paid, not by today’s market price. Hold a growing dividend long enough and this number keeps climbing.',
      },
      drip: {
        term: 'DRIP',
        body: 'Reinvesting each dividend into more shares straight away, so the next payment is calculated on a larger base. This is where compounding comes from.',
      },
      payoutRatio: {
        term: 'Payout ratio',
        body: 'The share of earnings paid out as dividends. Too low and you are barely paid; too high and there is little left to grow with, and the dividend is easier to cut.',
      },
      tax: {
        term: 'Dividend tax',
        body: 'Thai dividends are withheld at 10 percent. You can either stop there or include them in your annual income tax return to claim the dividend tax credit.',
      },
    },
  },

  dividend: {
    title: 'Long-run dividend projection',
    subtitle: 'Portfolio value and dividend income year by year, compounded through reinvestment',
    fields: {
      principal: {
        label: 'Starting principal',
        help: 'The capital you already have on day one, before any of the money you plan to add later.',
      },
      yield: {
        label: 'Annual dividend yield',
        help: 'Annual dividend as a percentage of the share price. Steady Thai dividend payers usually sit between 3 and 7 percent. The higher it goes, the harder you should look at whether it is sustainable.',
      },
      taxable: {
        label: 'Dividend tax withheld',
        help: 'Choose Yes if tax is withheld from your dividends. Choose No for cases where it is not, such as certain funds, RMF and SSF.',
      },
      taxRate: {
        label: 'Dividend tax rate',
        help: 'Thai stocks withhold 10 percent. US dividends paid to Thai residents are withheld at 15 percent under the tax treaty.',
        presets: {
          label: 'Common rates',
          th: 'Thailand 10%',
          us: 'United States 15%',
          none: 'No tax',
        },
      },
      growth: {
        label: 'Expected annual growth',
        sublabel: 'Dividend and share price grow at the same rate',
        help: 'How fast the company raises its dividend each year, with the share price following, which keeps the yield flat. For Thai dividend payers 2 to 5 percent is a reasonable range.',
      },
      frequency: {
        label: 'Payment frequency',
        help: 'Most Thai stocks pay once or twice a year; property funds and REITs usually pay quarterly. More frequent payments compound faster when DRIP is on.',
        monthly: 'Monthly',
        quarterly: 'Quarterly',
        semiannual: 'Twice a year',
        yearly: 'Once a year',
      },
      contribution: {
        label: 'Annual contribution',
        help: 'New money added to the portfolio each year. It lands at year end, so it starts earning dividends the following year.',
      },
      drip: {
        label: 'Reinvest dividends',
        help: 'With this on, each after-tax dividend buys more shares immediately, so the next payment is earned on a bigger base.',
      },
      years: {
        label: 'Investing timeframe',
        help: 'How many years you plan to hold, from 1 to 60.',
      },
    },
    summary: {
      endingBalance: 'Portfolio value at the end',
      annualIncome: 'Dividend in the final year',
      monthlyIncome: 'Average per month',
      totalDividends: 'Total dividends received',
      yieldOnCost: 'Yield on cost at the end',
      totalGain: 'Growth on top of what you put in, dividends included',
      totalContributions: 'Total money put in',
    },
    charts: {
      balance: 'Portfolio value',
      income: 'Annual dividend',
      yieldOnCost: 'Yield on cost',
      contributed: 'Money put in',
    },
    table: {
      year: 'Year',
      principal: 'Opening balance',
      gross: 'Dividend before tax',
      net: 'Dividend after tax',
      dripValue: 'Value after DRIP',
      priceGrowth: 'Price growth',
      contribution: 'Contribution',
      newBalance: 'Closing balance',
      cumulative: 'Dividends to date',
      contributions: 'Invested to date',
      yieldOnCost: 'Yield on cost',
    },
    notes: {
      one: '**Yield is held flat** because the dividend and the share price are assumed to grow together.',
      two: 'Contributions land at year end, so they **earn nothing in the year they are made**.',
      three: 'Yield on cost uses the money invested **as at the start of that year**.',
    },
  },

  dca: {
    title: 'Income goal and DCA plan',
    subtitle: 'Two questions: how much capital the goal needs, and how much to save each month',
    tabs: {
      howLong: 'Save this much, how long does it take',
      howMuch: 'Reach it in N years, how much per month',
    },
    fields: {
      targetMonthlyIncome: {
        label: 'Target monthly dividend',
        help: 'After-tax dividend income you want each month, in today’s money.',
      },
      netYield: {
        label: 'Expected net yield',
        help: 'Yield after tax. A Thai stock yielding 5 percent with 10 percent withholding nets 4.5 percent.',
      },
      currentPortfolio: { label: 'Portfolio today', help: 'What your investments are worth now.' },
      monthlyContribution: {
        label: 'Monthly saving',
        help: 'New money added to the portfolio every month. The amount stays the same; it does not rise with inflation.',
      },
      annualReturn: {
        label: 'Total annual return',
        help: 'Price plus dividends before inflation, assuming every dividend is reinvested.',
      },
      inflation: {
        label: 'Annual inflation',
        help: 'The goal is in today’s money, so the capital it really takes rises with inflation every year. Enter 0 to leave it out.',
      },
      horizon: { label: 'Reach the goal within', help: 'The number of years you are giving yourself.' },
    },
    results: {
      capitalNeeded: 'Capital required',
      capitalNeededHint: 'In today’s money, at the net yield you entered',
      yearsNeeded: 'Time to reach the goal',
      monthlyNeeded: 'Required monthly saving',
      yearlyNeeded: 'Which is per year',
      progress: 'Progress so far',
      shortfall: 'Still short by',
      reached: 'Goal already reached',
      neverReached: 'These numbers do not get there within 100 years. Try saving more or revisiting the return.',
      incomeNow: 'Income today',
      atTarget: 'Capital required by then, with inflation',
      chartTitle: 'The path to the goal (today’s money)',
      milestone: 'Milestones along the way',
      milestoneIncome: 'Monthly dividend',
      milestoneYears: 'Reached in',
    },
  },

  valuation: {
    title: 'Yield and target price',
    subtitle: 'The per-stock numbers, before you decide the price is good enough',
    fields: {
      symbol: { label: 'Ticker', help: 'For your own reading only, it does not affect the maths.' },
      price: { label: 'Current price', help: 'Market price per share right now.' },
      dps: {
        label: 'Annual dividend per share',
        help: 'All payments in one year added together. If it pays twice a year, add both.',
      },
      cost: { label: 'Your cost per share', help: 'Your average buy price, used for yield on cost.' },
      eps: { label: 'Annual earnings per share', help: 'Net profit per share, used for the payout ratio.' },
      growth: { label: 'Dividend growth per year', help: 'How fast you expect the dividend to grow.' },
      requiredReturn: {
        label: 'Return you require',
        help: 'The minimum return you would accept, used as the discount rate in Gordon Growth. It has to exceed the growth rate.',
      },
      targetYield: {
        label: 'Yield you want',
        help: 'Used in reverse, to find the price that would deliver this yield.',
      },
      targetIncome: { label: 'Target annual income', help: 'Used to work out how many shares you need.' },
    },
    results: {
      currentYield: 'Dividend yield',
      yieldOnCost: 'Yield on cost',
      payoutRatio: 'Payout ratio',
      fairValue: 'Gordon Growth value',
      marginOfSafety: 'Gap to market price',
      priceForYield: 'Price for your target yield',
      chowder: 'Chowder number',
      yearsToDouble: 'Dividend doubles in',
      dpsIn10: 'Dividend per share in 10 years',
      yocIn10: 'Yield on cost in 10 years',
      sharesNeeded: 'Shares required',
      costNeeded: 'Cost to buy them',
      undervalued: 'below value',
      overvalued: 'above value',
      growthChart: 'Dividend per share ahead',
    },
    notes: {
      gordon:
        'Gordon Growth only fits companies that **pay steadily and grow slowly and predictably**. If your required return does not exceed the growth rate, the formula has no answer.',
      payout:
        'A sustainable payout ratio for an ordinary company usually sits between **40 and 70 percent**. Property funds and REITs run much higher by design.',
      chowder:
        'The Chowder number is dividend yield plus dividend growth. A common screen keeps names scoring roughly **12 and above**.',
    },
  },

  fire: {
    title: 'Compounding and financial independence',
    subtitle: 'How far the money grows, and how much of it you need to stop working',
    tabs: { compound: 'Compound interest', fire: 'Financial independence' },
    compound: {
      fields: {
        principal: { label: 'Starting amount', help: 'The first lump sum you put in.' },
        contribution: { label: 'Added each period', help: 'What you add every period.' },
        annualReturn: { label: 'Annual return', help: 'Growth over a whole year. At 8 percent, 100 baht becomes 108 after one year.' },
        years: { label: 'Time invested', help: 'How many years you leave it to work.' },
        frequency: {
          label: 'Contribution frequency',
          help: 'How often you add money. The yearly return is the same whichever you pick.',
          monthly: 'Monthly',
          quarterly: 'Quarterly',
          yearly: 'Yearly',
        },
        inflation: {
          label: 'Annual inflation',
          help: 'Used to restate the result in today’s money. Thai inflation runs around 2 to 3 percent over the long run.',
        },
      },
      results: {
        finalBalance: 'Ending value',
        realBalance: 'In today’s money',
        contributed: 'Total put in',
        interest: 'Growth on top',
        multiple: 'Multiple of what you put in',
        chart: 'Contributions against total value',
        legendContributed: 'Put in',
        legendBalance: 'Total value',
      },
    },
    plan: {
      fields: {
        monthlyExpense: {
          label: 'Monthly spending',
          help: 'What you want to spend once you stop working, in today’s money.',
        },
        withdrawalRate: {
          label: 'Annual withdrawal rate',
          help: 'How much you take out in the first year. The 4 percent rule is the common starting point; 3 to 3.5 is the cautious version.',
        },
        currentPortfolio: { label: 'Portfolio today', help: 'Total investments you already hold.' },
        monthlyContribution: { label: 'Monthly saving', help: 'New money added every month. The amount stays the same; it does not rise with inflation.' },
        annualReturn: { label: 'Annual return', help: 'Total return before inflation is taken out.' },
        inflation: { label: 'Annual inflation', help: 'The portfolio you really need rises with inflation every year.' },
      },
      results: {
        fireNumber: 'Portfolio required',
        fireNumberHint: 'In today’s money',
        yearsToFire: 'Years to get there',
        atTarget: 'What that is worth once inflated',
        realReturn: 'Real return after inflation',
        coverage: 'Covered so far',
        annualWithdrawal: 'Withdraw per year',
        monthlyWithdrawal: 'Withdraw per month',
        never: 'These numbers do not reach the target within 100 years. Try saving more, spending less, or revisiting the return.',
        negativeReal: 'The return after inflation is negative, so the money loses value over time.',
        chart: 'Portfolio against target (today’s money)',
      },
    },
  },

  portfolio: {
    title: 'Portfolio and dividend calendar',
    subtitle: 'What you actually hold, what it pays, and which months it arrives',
    empty: {
      title: 'Nothing in the portfolio yet',
      body: 'Add holdings one at a time, or load the sample data to see how the page works. Everything stays in your own browser.',
    },
    summary: {
      marketValue: 'Market value',
      cost: 'Total cost',
      gain: 'Gain from price',
      annualDividend: 'Annual dividend',
      monthlyAverage: 'Average per month',
      portfolioYield: 'Portfolio yield',
      yieldOnCost: 'Yield on cost',
      positions: 'Positions held',
    },
    table: {
      symbol: 'Stock',
      shares: 'Shares',
      cost: 'Cost/share',
      price: 'Price',
      dps: 'Dividend/share',
      value: 'Value',
      gain: 'Gain',
      annualDividend: 'Dividend/yr',
      yield: 'Yield',
      yieldOnCost: 'YoC',
      weight: 'Weight',
      actions: '',
    },
    calendar: {
      title: 'Dividend calendar',
      subtitle: 'Expected dividends per month, from the frequency and first payment month you entered',
      noData: 'Add a holding to see the calendar',
      monthTotal: 'Month total',
    },
    allocation: 'Allocation',
    backup: {
      error: 'That file could not be read, or has no holdings in it',
      confirm: 'Replace the current portfolio with this file. Holdings in the file',
      done: 'Imported',
    },
    form: {
      addTitle: 'Add a holding',
      editTitle: 'Edit holding',
      description: 'Prices and dividends are entered per share. Everything stays in your browser.',
      symbol: 'Ticker',
      name: 'Full name',
      namePlaceholder: 'Optional',
      shares: 'Shares held',
      cost: 'Average cost per share',
      price: 'Current price per share',
      dps: 'Annual dividend per share',
      frequency: 'Pays',
      firstMonth: 'First payment month of the year',
      required: 'Enter a ticker and a share count first',
    },
    deleteConfirm: 'Remove this holding from the portfolio',
  },

  notFound: {
    title: 'Page not found',
    body: 'That page does not exist, or it has moved.',
    back: 'Back to home',
  },
}
