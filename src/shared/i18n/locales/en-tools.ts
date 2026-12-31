import type { thTools } from './th-tools'

export const enTools: typeof thTools = {
  average: {
    title: 'Average cost',
    subtitle:
      'What several purchases average out to, or how many more shares it takes to reach the cost you want. Works for stocks and fund units.',
    tabs: { lots: 'Combine purchases', target: 'Aim for a cost' },
    lot: 'Purchase',
    addLot: 'Add purchase',
    removeLot: 'Remove purchase',
    fields: {
      price: 'Price per share',
      shares: 'Shares',
      marketPrice: { label: 'Current price', help: 'Compared with your average to show the gain' },
      heldShares: { label: 'Shares held', help: 'Shares or units you already own' },
      heldAverage: { label: 'Average cost now', help: 'Cost per share before buying more' },
      buyPrice: { label: 'Price of the next purchase', help: 'What you expect to pay' },
      target: {
        label: 'Average cost you want',
        help: 'Has to sit between your cost now and the next purchase price',
      },
    },
    results: {
      average: 'Average cost',
      totalShares: 'Total shares',
      totalCost: 'Total invested',
      gain: 'Gain or loss now',
      sharesNeeded: 'Buy another',
      moneyNeeded: 'Extra money needed',
      impossible:
        'Buying at this price can never reach that average. Pick a target between your cost and the purchase price.',
      chart: 'Average cost after each purchase',
    },
    note: '**Commission is not included.** Averaging down also concentrates more of your money in one stock.',
  },

  trade: {
    title: 'Profit and position size',
    subtitle:
      'What a trade leaves you after fees, the price that breaks even, and how many shares to buy when your loss has a limit.',
    tabs: { profit: 'Profit or loss', size: 'How many to buy' },
    fields: {
      buyPrice: { label: 'Buy price', help: 'Price paid per share' },
      sellPrice: { label: 'Sell price', help: 'Price per share you sold at, or plan to' },
      shares: { label: 'Shares', help: 'Shares bought and sold' },
      commission: {
        label: 'Fees per side',
        help: 'Commission plus exchange fees before VAT, charged on both the buy and the sell. 0.157% is common in Thailand; use your own broker’s rate.',
      },
      minCommission: {
        label: 'Minimum commission',
        help: 'Some brokers charge a minimum, such as 50 baht a day. Enter 0 if yours does not.',
      },
      vat: { label: 'VAT', help: 'Charged on the fees, not on the value of the shares' },
      dividends: {
        label: 'Dividends while holding',
        help: 'Total after tax. Enter 0 if there were none.',
      },
      capital: { label: 'Total capital', help: 'The whole portfolio, not only this trade' },
      risk: {
        label: 'Most you will lose',
        help: 'Share of total capital you accept losing on this trade. 1 to 2 percent is common.',
      },
      entry: { label: 'Entry price', help: 'Price per share you plan to buy at' },
      stop: { label: 'Stop price', help: 'Where you sell if it goes wrong. Must be below the entry.' },
      target: { label: 'Target price', help: 'Compares the hoped-for gain with the risk' },
      lot: { label: 'Board lot', help: 'Thai stocks trade in lots of 100 on the main board' },
    },
    results: {
      netProfit: 'Net profit or loss',
      returnPct: 'Return',
      breakEven: 'Break-even sell price',
      breakEvenHint: 'Fees and dividends included',
      invested: 'Paid when buying',
      proceeds: 'Received when selling',
      fees: 'Total fees',
      chart: 'Profit or loss by sell price',
      evenLine: 'Break even',
      sizeShares: 'Buy at most',
      sizeValue: 'Money needed',
      weight: 'Share of total capital',
      maxLoss: 'Loss if the stop is hit',
      rewardRisk: 'Expected gain per 1 baht at risk',
      capped: 'Limited by your capital, not by the risk',
      invalidStop: 'The stop has to be below the entry price',
    },
    sizeNote:
      '**The real loss can be larger** if the price opens below your stop, and fees are not included.',
  },

  funds: {
    title: 'Fund fee comparison',
    subtitle:
      'Two funds holding the same assets at different fees: how far apart they end up. Plus the average yearly return of any investment.',
    tabs: { fees: 'Compare fees', cagr: 'Yearly return' },
    fundA: 'Fund A',
    fundB: 'Fund B',
    fields: {
      principal: { label: 'First investment', help: 'Money invested on day one' },
      monthly: { label: 'Added each month', help: 'Paid in at the end of each month. Enter 0 for none.' },
      gross: {
        label: 'Return before fees',
        help: 'Yearly return of the assets before the fund takes its costs. The same figure is used for both funds.',
      },
      years: { label: 'Time', help: 'Years invested' },
      fee: {
        label: 'Total expense ratio',
        help: 'Yearly cost, listed in the fund fact sheet',
      },
      load: {
        label: 'Front-end fee',
        help: 'Added on top of the unit price when you buy. Enter 0 for none.',
      },
      start: { label: 'Starting value', help: 'Money invested, or the first NAV' },
      end: { label: 'Value now', help: 'Latest value or NAV, including dividends received' },
      held: { label: 'Held for', help: 'Decimals are fine, such as 2.5 years' },
    },
    results: {
      final: 'Final value',
      gap: 'Difference',
      gapHint: 'of the better fund’s value',
      invested: 'Total money put in',
      feeCost: 'Lost to fees',
      chart: 'Value after fees',
      cagr: 'Average yearly return',
      total: 'Total return',
      gain: 'Gain or loss',
      cagrChart: 'The path if every year grew the same',
      value: 'Value',
    },
    cagrNote:
      'For a **single sum with nothing added or withdrawn** along the way. With regular contributions this figure is off.',
    feeNote:
      'Past returns do not guarantee future ones, but **fees are taken every year** whether the fund gains or loses.',
  },

  withdraw: {
    title: 'How long will the money last',
    subtitle:
      'With this much saved and this much spent each month, when does it run out, and what is the most you can take.',
    fields: {
      portfolio: { label: 'Savings', help: 'Portfolio value on the day withdrawals start' },
      monthly: { label: 'Withdrawn each month', help: 'First-year amount, taken at the start of each month' },
      annualReturn: {
        label: 'Yearly return',
        help: 'Return on whatever is still invested. Usually set lower after retirement.',
      },
      inflation: { label: 'Yearly inflation', help: 'Withdrawals go up by this much once a year' },
      years: { label: 'Make it last', help: 'Used to work out the most you can withdraw' },
    },
    results: {
      lasts: 'The money lasts',
      forever: 'Over 60 years',
      months: 'months',
      maxMonthly: 'Most you can withdraw a month',
      maxMonthlyHint: 'to make it last',
      rate: 'First-year withdrawal rate',
      rateHint: 'The common rule is 4%',
      chart: 'Money left each year',
      balance: 'Balance',
    },
    note: 'This assumes the same return every year. A bad market early in retirement **drains the money sooner**, so leave a margin.',
  },

  tax: {
    title: 'Tax on Thai and US stocks',
    subtitle:
      'What you owe on dividends and on selling shares, worked out step by step, with the source and date of every rule.',
    tabs: { thai: 'Thai stocks', us: 'US stocks' },
    fields: {
      netIncome: {
        label: 'Net income for the year',
        help: 'After expenses and allowances, not counting dividends or gains on shares',
      },
      dividend: {
        label: 'Dividends for the year',
        help: 'Before withholding tax, all Thai stocks together',
      },
      corporateRate: {
        label: 'Company tax rate',
        help: 'On the withholding certificate (50 Tawi). Usually 20% in Thailand. Enter 0 for profits exempt from tax, such as BOI.',
      },
      venue: {
        label: 'Where you sold',
        help: 'Selling through a broker on the Stock Exchange of Thailand is on the exchange. A private transfer is off it.',
        on: 'On exchange',
        off: 'Off exchange',
      },
      cost: { label: 'Cost of shares sold', help: 'What you paid for the shares you sold' },
      proceeds: { label: 'Sale proceeds', help: 'Total received from the sale' },
      usDividend: {
        label: 'Dividends for the year (USD)',
        help: 'Before the US takes its withholding tax',
      },
      grossIncome: {
        label: 'Thai income before deductions',
        help: 'Your income for the year before expenses and allowances. The Revenue Department uses it to cap the credit. Until you fill it in, it is net income plus 160,000 baht, the usual expenses and personal allowance on a salary.',
      },
      w8ben: {
        label: 'W-8BEN filed with the broker',
        help: 'The form that says you are not a US person. It gets you the 15% treaty rate on dividends instead of 30%.',
      },
      shares: { label: 'Shares sold', help: 'Enter 0 if you sold none' },
      buyUsd: { label: 'Buy price', help: 'Dollars per share' },
      sellUsd: { label: 'Sell price', help: 'Dollars per share' },
      remitFx: {
        label: 'Baht per dollar on arrival',
        help: 'The Revenue Department asks for the commercial bank rate on the day the money enters Thailand, or the Bank of Thailand reference rate from the close of the previous working day.',
      },
      resident: {
        label: '180 days in Thailand when earned',
        help: 'Counts the year you received the dividend or sold the shares, not the year you bring the money in. Below 180 days in that year, it is not taxed in Thailand.',
      },
      remitted: {
        label: 'Brought into Thailand',
        help: 'Share of the dividends and gains transferred this year. What stays abroad is not taxed in Thailand yet.',
      },
    },
    results: {
      totalThai: 'Lowest total tax',
      totalThaiHint: 'Better choice for dividends, plus tax on the sale',
      better: 'Better for dividends',
      file: 'File for the credit',
      stop: 'Stop at 10%',
      same: 'No difference',
      benefit: 'Difference',
      refund: 'Negative means you get back more than was withheld',
      saleTax: 'Tax on the sale',
      saleExempt: 'Sold on the exchange, exempt',
      saleTaxed: 'Sold off the exchange, gain added to income',
      chart: 'Tax on the dividends, both ways',
      usTax: 'US tax',
      thaiTax: 'Thai tax to pay',
      thaiTaxHint: 'After credit for the US tax',
      thaiTaxNone: 'Nothing to tax in Thailand this year',
      totalTax: 'Tax in both countries',
      net: 'Left after tax',
      dividends: 'Dividends',
      short: { gains: 'Gain', file: 'File', usTax: 'US tax', thaiTax: 'Thai tax', net: 'Left' },
      usChart: 'From dividends and gain to what you keep (baht)',
      brackets: 'Thai income tax brackets',
      income: 'Net income',
      rate: 'Rate',
      over: 'Over',
      yourBracket: 'yours',
    },
    stepsTitle: 'How the tax is worked out',
    thaiSteps: {
      withheld: {
        label: 'Withheld from the dividends',
        detail: 'Dividends x 10%. You may stop here.',
      },
      credit: {
        label: 'Credit if you file',
        detail: 'Dividends x company tax rate / (100 - company tax rate)',
      },
      extraTax: {
        label: 'Extra income tax',
        detail: 'Dividends plus credit are added to net income and taxed by bracket',
      },
      ifFiled: { label: 'Tax on the dividends if filed', detail: 'Extra income tax - credit' },
      gain: { label: 'Gain on the sale', detail: 'Proceeds - cost' },
      sale: {
        label: 'Tax on the sale',
        exempt: 'Sold on the Stock Exchange of Thailand, so the gain is exempt from income tax',
        taxed: 'Sold off the exchange, so the gain is added to net income and taxed by bracket',
      },
    },
    usSteps: {
      withholding: {
        label: 'US tax on dividends',
        treaty: 'Dividends x 15% under the Thailand-US treaty, taken before the money reaches you',
        full: 'Dividends x 30%, because no W-8BEN was filed',
      },
      usGain: {
        label: 'US tax on the gain',
        detail:
          'Generally none if you are not a US person and spend under 183 days there in the year',
      },
      thaiGain: {
        label: 'Gain on the sale in baht',
        detail: 'Shares x (sell price - buy price) x rate on arrival in Thailand',
      },
      remitted: {
        label: 'Income taxed in Thailand',
        detail:
          '(Dividends before US tax + gain) x share brought into Thailand. A loss counts as zero gain.',
      },
      thaiTax: {
        label: 'Thai tax before credit',
        detail: 'How much the tax by bracket rises once this is added to net income',
      },
      credit: {
        label: 'Credit for the US tax',
        detail:
          'The smaller of 15% of the dividends brought in, and Thai tax for the year x US income / total income before deductions',
      },
      due: { label: 'Thai tax to pay', detail: 'Thai tax before credit - credit' },
    },
    thaiNotes: [
      'If you file, **every dividend of that year has to be included**. You cannot pick only some.',
      'Dividends from profits that paid no corporate tax, such as BOI, and from some funds **carry no credit**.',
      'The exemption covers securities sold on the Stock Exchange of Thailand, but **not debentures or bonds**.',
      'Specific business tax on shares sold on the exchange **is still exempt** under Royal Decree 240, which the Revenue Department page for section 91/2 still refers to.',
      'The **0.5% minimum tax** under section 48(2), which can affect people with income other than a salary, is left out.',
      'For individuals living in Thailand. An estimate only: **check with the Revenue Department before filing**.',
    ],
    usNotes: [
      'Thai tax falls in the year the money is brought in, even if that is after the year it was earned. Income **earned before 1 January 2024 is not taxed**.',
      '**Your own capital coming back is not taxed**, only dividends and gains. You have to assess for yourself which of these the money is.',
      'Gains are counted **sale by sale**, only the part above cost, so a loss is not set against dividends.',
      'Claiming the credit **needs proof of the tax withheld**, such as a withholding certificate, and any credit above the cap cannot be carried to the next year.',
      'If 30% was withheld, this page credits **no more than 15%**, the most the treaty allows.',
      'If a shareholder dies owning more than **$60,000** of US assets, the estate may have to file a US estate tax return. That is not calculated here.',
      'For individuals who are not US persons and hold ordinary US companies, **not REITs or publicly traded partnerships (PTP)**. An estimate only.',
    ],
    sources: {
      title: 'Where the tax information comes from',
      checked: 'All last opened and checked on',
      updated: 'Page last updated',
      file: 'File last updated',
      items: {
        code: {
          name: 'Thai Revenue Department: Revenue Code, sections 40 to 50',
          covers: '10% dividend withholding, the section 47 bis credit, and foreign income under section 41 (in Thai)',
        },
        reg126: {
          name: 'Thai Revenue Department: Ministerial Regulation 126, clause 2 (23)',
          covers: 'Exempts gains on securities sold on the Stock Exchange of Thailand (in Thai)',
        },
        brackets: {
          name: 'Thai Revenue Department: PND.94 instructions, tax year 2026, table 1',
          covers: 'Personal income tax brackets and the exempt first 150,000 baht (in Thai)',
        },
        sbt: {
          name: 'Thai Revenue Department: Revenue Code, section 91/2 (7)',
          covers: 'Specific business tax on shares sold on the exchange, with its reference to Royal Decree 240 (in Thai)',
        },
        sbtExempt: {
          name: 'Thai Revenue Department: Royal Decree 240, section 3 (1)',
          covers: 'Exempts shares sold on the exchange from that tax. Section 91/2 above still refers to it (in Thai)',
        },
        foreignTool: {
          name: 'Thai Revenue Department: foreign tax credit calculator',
          covers: 'Home of the official calculator, guide and Q&A. Use it to check before filing.',
        },
        foreignQna: {
          name: 'Thai Revenue Department: Q&A on section 41 paragraph 2',
          covers: 'The 180 day rule, capital, gains on shares and exchange rates, under Orders Por.161 and Por.162/2566 (in Thai)',
        },
        foreignGuide: {
          name: 'Thai Revenue Department: foreign tax credit guide (November 2025)',
          covers: 'The formula for the credit cap, and the documents to keep (in Thai)',
        },
        treatyTable: {
          name: 'IRS: Tax treaty tables, table 1',
          covers: 'The 15% rate on dividends for residents of Thailand',
        },
        treaty: {
          name: 'IRS: Thailand tax treaty documents',
          covers: 'The treaty text as published by the IRS, articles 10, 13 and 25',
        },
        fdap: {
          name: 'IRS: Fixed, determinable, annual, periodical income',
          covers: 'Dividends paid to nonresidents are taxed at 30% or the treaty rate',
        },
        usGains: {
          name: 'IRS: Taxation of capital gains of nonresidents',
          covers: 'The 183 day rule for gains on shares',
        },
        w8ben: {
          name: 'IRS: About Form W-8 BEN',
          covers: 'The form used to claim the treaty rate',
        },
        estate: {
          name: 'IRS: Nonresidents with U.S. assets, estate tax returns',
          covers: 'The $60,000 threshold for US estate tax',
        },
      },
    },
  },

  rebalance: {
    title: 'Rebalance a portfolio',
    subtitle:
      'How far your mix has drifted from the plan, and what to buy or sell to bring it back.',
    tabs: { both: 'Buy and sell', buyOnly: 'Buy only' },
    assets: 'Assets',
    addAsset: 'Add asset',
    removeAsset: 'Remove',
    fromPortfolio: 'Use my portfolio',
    confirmReplace: 'Replace the current list with the stocks from your portfolio',
    defaults: { thai: 'Thai stocks', global: 'Global stocks', bond: 'Bonds', gold: 'Gold' },
    fields: {
      name: 'Name',
      value: 'Value now',
      target: 'Target',
      newMoney: { label: 'New money to add', help: 'Enter 0 if you are not adding any' },
    },
    results: {
      total: 'Value afterwards',
      drift: 'Largest drift',
      trades: 'Total to trade',
      plan: 'What to do',
      now: 'Now',
      goal: 'Target',
      after: 'After',
      trade: 'Buy / sell',
      buy: 'Buy',
      sell: 'Sell',
      hold: 'Nothing to do',
      chart: 'Mix now against the target',
      targetSum: 'Targets add up to',
      targetSumHint: 'That is not 100%, so they are scaled to 100% first',
      empty: 'Enter a value and a target for at least one asset',
      needMoney: 'Buy only needs some new money to add',
    },
    note: 'Selling costs fees, and tax-saving funds have **holding conditions**. Check before you sell.',
  },
}
