// Any address that doesn't exist shows the "not found" page inside the site's design.
import { notFound } from 'next/navigation'

export default function Missing() {
  notFound()
}
