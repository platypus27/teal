import {
  Announcer,
  AspectRatio,
  BackTop,
  Box,
  Button,
  Center,
  Columns,
  Container,
  CopyButton,
  CountdownTimer,
  FocusTrap,
  Flex,
  Grid,
  HighlightText,
  InfiniteScroll,
  LazyImage,
  LoadingBar,
  Marquee,
  Masonry,
  NetworkStatus,
  NumberTicker,
  OfflineBanner,
  Presence,
  Reveal,
  SaveStatus,
  ScrollShadow,
  Section,
  ShareButton,
  Stack,
  StatusDot,
  StickyHeader,
  ThemeToggle,
  TruncatedText,
  VirtualList,
  VisuallyHidden,
} from '@kryv/teal'
import { useEffect } from 'react'

const picture = 'data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%22120%22 height=%2280%22%3E%3Crect width=%22120%22 height=%2280%22 fill=%22%23087%22/%3E%3C/svg%3E'
/** @type {Array<'neutral' | 'info' | 'success' | 'warning' | 'danger'>} */
const tones = ['neutral', 'info', 'success', 'warning', 'danger']
/** @type {Array<'saved' | 'saving' | 'error'>} */
const saveStates = ['saved', 'saving', 'error']

/** BackTop shows itself after the page has been scrolled, so the fixture makes the page tall and scrolls it. */
function ScrolledBackTop({ className }) {
  useEffect(() => { window.scrollTo(0, 200) }, [])
  return <><div style={{ height: 3000 }} aria-hidden="true" /><BackTop threshold={0} className={className} /></>
}

/** OfflineBanner shows itself when the browser goes offline, which the fixture announces the way the browser does. */
function OfflineNow({ className }) {
  useEffect(() => { window.dispatchEvent(new Event('offline')) }, [])
  return <OfflineBanner message="You are offline" onDismiss={() => {}} className={className} />
}

/**
 * Layout primitives and small utilities.
 * @type {Record<string, (cls: (slot?: string) => string) => import('react').ReactNode>}
 */
export const misc = {
  Box: (c) => <><Box className={c()}>Plain</Box><Box p={4} m={2} className={c()}>Spaced</Box></>,
  Center: (c) => <><Center className={c()}>Centred</Center><Center inline className={c()}>Inline</Center></>,
  Columns: (c) => <Columns columns={2} gap={4} className={c()}><p>One</p><p>Two</p></Columns>,
  Container: (c) => <Container size="md" className={c()}>Contained</Container>,
  Flex: (c) => <><Flex className={c()}>Plain</Flex><Flex gap={4} align="center" justify="between" wrap className={c()}>Spaced</Flex></>,
  Grid: (c) => <><Grid className={c()}><p>One</p><p>Two</p></Grid><Grid columns={3} gap={4} className={c()}><p>One</p></Grid></>,
  Masonry: (c) => <Masonry columns={2} gap={4} className={c()}><p>One</p><p>Two</p></Masonry>,
  Stack: (c) => <><Stack className={c()}>Plain</Stack><Stack direction="row" gap={4} align="center" className={c()}>Row</Stack></>,
  Section: (c) => <><Section className={c()}>Plain</Section><Section container spacing="lg" className={c()}>Contained</Section></>,
  StickyHeader: (c) => <StickyHeader offset={8} className={c()}>Sticky</StickyHeader>,
  ScrollShadow: (c) => <ScrollShadow className={c()}><div style={{ height: 300 }}>Tall</div></ScrollShadow>,
  AspectRatio: (c) => <AspectRatio ratio={16 / 9} className={c()}>Ratio</AspectRatio>,
  VisuallyHidden: (c) => <VisuallyHidden className={c()}>Hidden</VisuallyHidden>,
  Announcer: (c) => <Announcer message="Saved" className={c()} />,
  BackTop: (c) => <ScrolledBackTop className={c()} />,
  CopyButton: (c) => <><CopyButton value="text" className={c()} /><CopyButton value="text" iconOnly className={c()} /></>,
  ShareButton: (c) => <ShareButton url="https://example.com" title="Share" className={c()} />,
  ThemeToggle: (c) => <ThemeToggle className={c()} />,
  CountdownTimer: (c) => <CountdownTimer targetDate={Date.now() + 86_400_000} className={c()} />,
  FocusTrap: (c) => <FocusTrap active={false} className={c()}><Button>Inside</Button></FocusTrap>,
  HighlightText: (c) => <HighlightText text="Find the word in this sentence" query="word" className={c()} highlightClassName={c('highlightClassName')} />,
  InfiniteScroll: (c) => <InfiniteScroll hasMore loading loader="Loading" onLoadMore={() => {}} className={c()}>Items</InfiniteScroll>,
  LazyImage: (c) => <LazyImage src={picture} alt="Picture" className={c()} />,
  Marquee: (c) => <Marquee className={c()}>Scrolling text</Marquee>,
  NumberTicker: (c) => <NumberTicker value={1204} className={c()} />,
  Presence: (c) => <Presence present className={c()}>Present</Presence>,
  Reveal: (c) => <Reveal once className={c()}>Revealed</Reveal>,
  TruncatedText: (c) => <div style={{ width: 80 }}><TruncatedText text="A long text that does not fit" className={c()} /></div>,
  VirtualList: (c) => <VirtualList height={120} itemHeight={30} items={Array.from({ length: 50 }, (_, index) => ({ id: index }))} renderItem={(item) => <div key={item.id}>Row {item.id}</div>} className={c()} />,
  LoadingBar: (c) => <><LoadingBar value={40} label="Loading" className={c()} /><LoadingBar label="Indeterminate" className={c()} /></>,
  NetworkStatus: (c) => <NetworkStatus className={c()} />,
  OfflineBanner: (c) => <OfflineNow className={c()} />,
  SaveStatus: (c) => <>{saveStates.map((status) => <SaveStatus key={status} status={status} className={c()} />)}</>,
  StatusDot: (c) => <>{tones.map((variant) => <StatusDot key={variant} variant={variant} pulse label={variant} className={c()} />)}</>,
}
