/**
 * Dictionary text in which `**like this**` marks the words worth catching when
 * skimming. Nothing else is parsed.
 */
export function Marked({ text }: { text: string }) {
  return text.split('**').map((part, index) =>
    index % 2 === 1 ? (
      <strong key={index} className="text-highlight font-semibold">
        {part}
      </strong>
    ) : (
      part
    ),
  )
}
