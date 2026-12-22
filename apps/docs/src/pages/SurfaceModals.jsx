import {
  ActionSheet,
  AlertDialog,
  BlockingOverlay,
  Button,
  Card,
  CookieConsent,
  Dialog,
  Field,
  ImageViewer,
  Input,
  Lightbox,
  NotificationCenter,
  OfflineBanner,
  PromptDialog,
} from '@kryv/teal'

/** Modal layers and banners for the surface scenes page. All data and pictures are made up. */

const noop = () => undefined
const picture = (sky, land) =>
  `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="960" height="600" viewBox="0 0 960 600"><rect width="960" height="600" fill="${sky}"/><circle cx="700" cy="170" r="70" fill="#fff" fill-opacity=".85"/><path d="M0 420 220 260 400 400 600 220 960 440V600H0Z" fill="${land}"/></svg>`)}`
const harbour = picture('#9fc6d4', '#2d5a4c')

/** @type {Record<string, import('react').ReactNode>} */
export const modals = {
  dialog: (
    <Dialog open title="Edit rule" description="Changes apply to every service." footer={<><Button variant="secondary">Cancel</Button><Button>Save</Button></>}>
      <Field label="Name" error="Enter a name."><Input /></Field>
    </Dialog>
  ),
  drawer: (
    <Dialog open placement="right" title="Rule details" description="Backup failures" footer={<Button>Save</Button>}>
      <p className="m-0 text-sm">Tells you when a nightly backup did not finish.</p>
    </Dialog>
  ),
  'bottom-sheet': (
    <Dialog open placement="bottom" title="Filters" footer={<Button>Apply</Button>}>
      <Field label="Service"><Input defaultValue="Gateway" /></Field>
    </Dialog>
  ),
  'alert-dialog': <AlertDialog open tone="danger" title="Delete the photo library?" description="Every photo and its thumbnails are removed. You cannot undo this." confirmText="Delete" trigger={<Button>Open</Button>} />,
  'prompt-dialog': <PromptDialog open title="Rename folder" description="Links to it keep working." label="Folder name" placeholder="Summer" confirmLabel="Rename" />,
  'action-sheet': (
    <ActionSheet
      open
      title="Harbour at dawn"
      description="Added by Robin on Friday"
      actions={[{ label: 'Share' }, { label: 'Move to another album with a rather long name' }, { label: 'Download', disabled: true }, { label: 'Delete photo', destructive: true }]}
    />
  ),
  lightbox: <Lightbox open images={[{ src: harbour, alt: 'A harbour', caption: 'The harbour at dawn' }, { src: harbour, alt: 'The same harbour' }]} />,
  'notification-center': (
    <NotificationCenter
      align="start"
      onMarkAllRead={noop}
      trigger={<Button variant="secondary">Notifications</Button>}
      items={[
        { id: 'a', appLabel: 'Yang', href: '#a', timestamp: '4 min ago', title: 'Nightly backup of the photo library did not finish', severity: 'danger' },
        { id: 'b', appLabel: 'Photos', href: '#b', timestamp: '1 h ago', title: 'Two albums were shared with you', severity: 'success' },
        { id: 'c', appLabel: 'Home', href: '#c', timestamp: 'Yesterday', title: 'Certificates renew on Sunday', severity: 'neutral', read: true },
      ]}
    />
  ),
  'notification-center-empty': <NotificationCenter align="start" items={[]} trigger={<Button variant="secondary">Notifications</Button>} />,
  'cookie-consent': <CookieConsent message="We use one cookie to keep you signed in." manageHref="#cookies" />,
  'offline-banner': <OfflineBanner />,
  'blocking-overlay': (
    <BlockingOverlay visible label="Saving changes" className="w-80 rounded-[var(--teal-radius-surface)]">
      <Card title="Backup"><p className="m-0 text-sm">The last run finished at 02:14 and copied 1,204 files to the other disk.</p><Button size="sm" className="mt-4">Run again</Button></Card>
    </BlockingOverlay>
  ),
  'image-viewer': <Card className="w-96 max-w-[calc(100vw-2rem)]"><ImageViewer src={harbour} alt="A harbour" defaultZoom={1.5} /></Card>,
}
