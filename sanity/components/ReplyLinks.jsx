// In a form submission, the WhatsApp number and email address are shown with a button
// that opens a chat or a new email straight away.
import { Button, Card, Flex, Text } from '@sanity/ui'
import { CommentIcon } from '@sanity/icons/Comment'
import { EnvelopeIcon } from '@sanity/icons/Envelope'
import { formatWhatsApp, waLink } from '../../lib/forms'

function ValueWithButton({ text, href, label, icon, tone, external }) {
  return (
    <Flex gap={2} align="center" wrap="wrap">
      <Card flex={1} padding={3} radius={2} border tone="transparent" style={{ minWidth: 200 }}>
        <Text size={2} style={{ userSelect: 'all' }}>{text}</Text>
      </Card>
      <Button
        as="a"
        href={href}
        target={external ? '_blank' : undefined}
        rel={external ? 'noopener noreferrer' : undefined}
        icon={icon}
        text={label}
        tone={tone}
        mode="ghost"
        padding={3}
      />
    </Flex>
  )
}

export function WhatsAppReply(props) {
  if (!props.value) return props.renderDefault(props)
  return (
    <ValueWithButton
      text={formatWhatsApp(props.value)}
      href={waLink(props.value)}
      label="Reply on WhatsApp"
      icon={CommentIcon}
      tone="positive"
      external
    />
  )
}

export function EmailReply(props) {
  if (!props.value) return props.renderDefault(props)
  return (
    <ValueWithButton
      text={props.value}
      href={`mailto:${props.value}`}
      label="Reply by email"
      icon={EnvelopeIcon}
      tone="primary"
    />
  )
}
