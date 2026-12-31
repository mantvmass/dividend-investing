/**
 * Where every tax rule on this page comes from: the authority itself, never a
 * news or law firm page. Each entry was opened and read on
 * `TAX_SOURCES_CHECKED`; move that date only after reading them all again.
 */
export const TAX_SOURCES_CHECKED = '2026-12-31'

export type TaxSource = {
  key:
    | 'code'
    | 'reg126'
    | 'brackets'
    | 'sbt'
    | 'sbtExempt'
    | 'foreignTool'
    | 'foreignQna'
    | 'foreignGuide'
    | 'treatyTable'
    | 'treaty'
    | 'fdap'
    | 'usGains'
    | 'w8ben'
    | 'estate'
  /** The date printed on the page, or when the site last replaced the file. */
  dateKind: 'updated' | 'file'
  date: string
  url: string
}

const THAI_BRACKETS: TaxSource = {
  key: 'brackets',
  dateKind: 'file',
  date: '2026-07-01',
  url: 'https://www.rd.go.th/fileadmin/tax_pdf/pit/2569/Ins94_160669.pdf',
}

const REVENUE_CODE: TaxSource = {
  key: 'code',
  dateKind: 'updated',
  date: '2026-11-17',
  url: 'https://www.rd.go.th/5937.html',
}

export const THAI_SOURCES: TaxSource[] = [
  REVENUE_CODE,
  {
    key: 'reg126',
    dateKind: 'updated',
    date: '2026-11-16',
    url: 'https://www.rd.go.th/2502.html',
  },
  {
    key: 'sbt',
    dateKind: 'updated',
    date: '2026-07-08',
    url: 'https://www.rd.go.th/5204.html',
  },
  THAI_BRACKETS,
  {
    key: 'sbtExempt',
    dateKind: 'updated',
    date: '2023-11-30',
    url: 'https://www.rd.go.th/2383.html',
  },
]

const IRS = 'https://www.irs.gov'
const IRS_NONRESIDENT = `${IRS}/individuals/international-taxpayers`
const RD_FILES = 'https://www.rd.go.th/fileadmin/user_upload/porphor'

export const US_SOURCES: TaxSource[] = [
  {
    key: 'usGains',
    dateKind: 'updated',
    date: '2026-12-30',
    url: `${IRS_NONRESIDENT}/the-taxation-of-capital-gains-of-nonresident-students-scholars-and-employees-of-foreign-governments`,
  },
  {
    key: 'fdap',
    dateKind: 'updated',
    date: '2026-12-21',
    url: `${IRS_NONRESIDENT}/fixed-determinable-annual-periodical-fdap-income`,
  },
  {
    key: 'foreignTool',
    dateKind: 'updated',
    date: '2026-12-18',
    url: 'https://www.rd.go.th/68221.html',
  },
  {
    key: 'treatyTable',
    dateKind: 'updated',
    date: '2026-12-15',
    url: `${IRS_NONRESIDENT}/tax-treaty-tables`,
  },
  {
    key: 'estate',
    dateKind: 'updated',
    date: '2026-11-23',
    url: `${IRS_NONRESIDENT}/some-nonresidents-with-us-assets-must-file-estate-tax-returns`,
  },
  REVENUE_CODE,
  {
    key: 'foreignQna',
    dateKind: 'file',
    date: '2026-11-11',
    url: `${RD_FILES}/PIT_Sec41_Paragraph2_QnA.pdf`,
  },
  {
    key: 'w8ben',
    dateKind: 'updated',
    date: '2026-10-02',
    url: `${IRS}/forms-pubs/about-form-w-8-ben`,
  },
  {
    key: 'treaty',
    dateKind: 'updated',
    date: '2026-08-09',
    url: `${IRS}/businesses/international-businesses/thailand-tax-treaty-documents`,
  },
  THAI_BRACKETS,
  {
    key: 'foreignGuide',
    dateKind: 'file',
    date: '2026-02-02',
    url: `${RD_FILES}/GuideTaxFromAbroad_TH.pdf`,
  },
]
