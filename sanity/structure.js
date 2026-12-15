// The menu on the left of the editor. Each page is a single document you open and edit;
// books are a list you can add to. At the bottom: what visitors send through the forms.
import { map } from 'rxjs'
import { HomeIcon } from '@sanity/icons/Home'
import { UserIcon } from '@sanity/icons/User'
import { BookIcon } from '@sanity/icons/Book'
import { UsersIcon } from '@sanity/icons/Users'
import { CalendarIcon } from '@sanity/icons/Calendar'
import { EnvelopeIcon } from '@sanity/icons/Envelope'
import { LockIcon } from '@sanity/icons/Lock'
import { RocketIcon } from '@sanity/icons/Rocket'
import { CogIcon } from '@sanity/icons/Cog'
import { InboxIcon } from '@sanity/icons/Inbox'
import { DownloadIcon } from '@sanity/icons/Download'
import { FORMS, FORM_TYPES } from '../lib/forms'
import { SUBMISSION_ICONS } from './schemaTypes/submissions'
import { ExportPane } from './components/ExportPane'

const single = (S, id, title, icon) =>
  S.listItem().title(title).id(id).icon(icon).child(S.document().schemaType(id).documentId(id).title(title))

const COUNTS = `{ ${FORM_TYPES.map((t) => `"${t}": count(*[_type == "${t}"])`).join(', ')} }`

// "Form submissions" → one list per form, each with a live count, newest first.
const submissions = (S, documentStore) =>
  S.listItem()
    .id('submissions')
    .title('Form submissions')
    .icon(InboxIcon)
    .child(() =>
      documentStore.listenQuery(COUNTS, {}, { throttleTime: 1000 }).pipe(
        map((counts) =>
          S.list()
            .id('submissions')
            .title('Form submissions')
            .items([
              ...FORM_TYPES.map((type) =>
                S.listItem()
                  .id(type)
                  .title(`${FORMS[type].listTitle} (${counts?.[type] ?? 0})`)
                  .icon(SUBMISSION_ICONS[type])
                  .schemaType(type)
                  .child(
                    S.documentTypeList(type)
                      .id(type)
                      .title(FORMS[type].listTitle)
                      .defaultOrdering([{ field: 'submittedAt', direction: 'desc' }])
                      .initialValueTemplates([]),
                  ),
              ),
              S.divider(),
              S.listItem()
                .id('download')
                .title('Download as CSV (Excel)')
                .icon(DownloadIcon)
                .child(S.component(ExportPane).id('download').title('Download as CSV')),
            ]),
        ),
      ),
    )

export const structure = (S, { documentStore }) =>
  S.list()
    .title('Website')
    .items([
      single(S, 'homePage', 'Home page', HomeIcon),
      single(S, 'aboutPage', 'About page', UserIcon),
      single(S, 'booksPage', 'Shop Books page', BookIcon),
      single(S, 'coachingPage', 'Coaching page', UsersIcon),
      single(S, 'eventsPage', 'Events page', CalendarIcon),
      single(S, 'contactPage', 'Contact page', EnvelopeIcon),
      single(S, 'privacyPage', 'Privacy page', LockIcon),
      S.divider(),
      S.documentTypeListItem('book').title('Books').icon(BookIcon),
      single(S, 'bookLaunch', 'Book launch', RocketIcon),
      S.divider(),
      single(S, 'siteSettings', 'Site settings', CogIcon),
      S.divider(),
      submissions(S, documentStore),
    ])
