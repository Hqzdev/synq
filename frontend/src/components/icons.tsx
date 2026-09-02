import { forwardRef } from 'react'
import type { ForwardRefExoticComponent, RefAttributes } from 'react'
import type { LucideIcon as LucideSourceIcon, LucideProps } from 'lucide-react'
import {
  AlertCircle as SourceAlertCircle,
  AlertTriangle as SourceAlertTriangle,
  AlignLeft as SourceAlignLeft,
  Archive as SourceArchive,
  ArchiveRestore as SourceArchiveRestore,
  ArrowDown as SourceArrowDown,
  ArrowLeft as SourceArrowLeft,
  ArrowRight as SourceArrowRight,
  ArrowUp as SourceArrowUp,
  ArrowUpDown as SourceArrowUpDown,
  Bell as SourceBell,
  Book as SourceBook,
  BookOpen as SourceBookOpen,
  Bot as SourceBot,
  Box as SourceBox,
  Check as SourceCheck,
  CheckCircle as SourceCheckCircle,
  CheckCircle2 as SourceCheckCircle2,
  CheckCircleIcon as SourceCheckCircleIcon,
  CheckIcon as SourceCheckIcon,
  ChartNoAxesCombined as SourceChartNoAxesCombined,
  ChevronDown as SourceChevronDown,
  ChevronDownIcon as SourceChevronDownIcon,
  ChevronLeft as SourceChevronLeft,
  ChevronRight as SourceChevronRight,
  ChevronRightIcon as SourceChevronRightIcon,
  ChevronUpIcon as SourceChevronUpIcon,
  CircleIcon as SourceCircleIcon,
  CircleHelp as SourceCircleHelp,
  Clock as SourceClock,
  Code as SourceCode,
  Command as SourceCommand,
  Copy as SourceCopy,
  Undo2 as SourceUndo2,
  Scissors as SourceScissors,
  Redo2 as SourceRedo2,
  Maximize2 as SourceMaximize2,
  Grip as SourceGrip,
  ClipboardPaste as SourceClipboardPaste,
  Database as SourceDatabase,
  Download as SourceDownload,
  Edit as SourceEdit,
  Edit2 as SourceEdit2,
  Edit3 as SourceEdit3,
  ExternalLink as SourceExternalLink,
  EyeOff as SourceEyeOff,
  FileEdit as SourceFileEdit,
  FileIcon as SourceFileIcon,
  FileQuestion as SourceFileQuestion,
  FileText as SourceFileText,
  FileTextIcon as SourceFileTextIcon,
  FolderOpen as SourceFolderOpen,
  Headphones as SourceHeadphones,
  InfoIcon as SourceInfoIcon,
  Key as SourceKey,
  Languages as SourceLanguages,
  LayoutGrid as SourceLayoutGrid,
  LayoutTemplate as SourceLayoutTemplate,
  Lightbulb as SourceLightbulb,
  Link as SourceLink,
  Link2 as SourceLink2,
  LinkIcon as SourceLinkIcon,
  List as SourceList,
  ListChecks as SourceListChecks,
  Loader2 as SourceLoader2,
  LoaderIcon as SourceLoaderIcon,
  LogOut as SourceLogOut,
  Menu as SourceMenu,
  MessageCircleQuestion as SourceMessageCircleQuestion,
  MessageSquare as SourceMessageSquare,
  Mic as SourceMic,
  Monitor as SourceMonitor,
  Moon as SourceMoon,
  MoreHorizontal as SourceMoreHorizontal,
  MoreVertical as SourceMoreVertical,
  Paperclip as SourcePaperclip,
  Play as SourcePlay,
  Plug as SourcePlug,
  Plus as SourcePlus,
  PlusIcon as SourcePlusIcon,
  RefreshCcw as SourceRefreshCcw,
  RefreshCw as SourceRefreshCw,
  Save as SourceSave,
  Search as SourceSearch,
  SearchIcon as SourceSearchIcon,
  Send as SourceSend,
  Server as SourceServer,
  Settings as SourceSettings,
  Settings2 as SourceSettings2,
  SlidersHorizontal as SourceSlidersHorizontal,
  ShieldAlert as SourceShieldAlert,
  Shuffle as SourceShuffle,
  Sparkles as SourceSparkles,
  StickyNote as SourceStickyNote,
  Sun as SourceSun,
  Trash2 as SourceTrash2,
  Unlink as SourceUnlink,
  Upload as SourceUpload,
  User as SourceUser,
  Users as SourceUsers,
  Volume2 as SourceVolume2,
  Wand2 as SourceWand2,
  Wrench as SourceWrench,
  X as SourceX,
  XCircle as SourceXCircle,
  XCircleIcon as SourceXCircleIcon,
} from 'lucide-react'

export type IconProps = LucideProps
export type LucideIcon = ForwardRefExoticComponent<LucideProps & RefAttributes<SVGSVGElement>>

function createIcon(Source: LucideSourceIcon): LucideIcon {
  return forwardRef<SVGSVGElement, LucideProps>(function Icon({ strokeLinecap, strokeLinejoin, strokeWidth, ...props }, ref) {
    return <Source ref={ref} strokeLinecap={strokeLinecap ?? 'round'} strokeLinejoin={strokeLinejoin ?? 'round'} strokeWidth={strokeWidth ?? 1.8} {...props} />
  })
}

export const AlertCircle = createIcon(SourceAlertCircle)
export const AlertTriangle = createIcon(SourceAlertTriangle)
export const AlignLeft = createIcon(SourceAlignLeft)
export const Archive = createIcon(SourceArchive)
export const ArchiveRestore = createIcon(SourceArchiveRestore)
export const ArrowDown = createIcon(SourceArrowDown)
export const ArrowLeft = createIcon(SourceArrowLeft)
export const ArrowRight = createIcon(SourceArrowRight)
export const ArrowUp = createIcon(SourceArrowUp)
export const ArrowUpDown = createIcon(SourceArrowUpDown)
export const Bell = createIcon(SourceBell)
export const Book = createIcon(SourceBook)
export const BookOpen = createIcon(SourceBookOpen)
export const Bot = createIcon(SourceBot)
export const Box = createIcon(SourceBox)
export const Check = createIcon(SourceCheck)
export const CheckCircle = createIcon(SourceCheckCircle)
export const CheckCircle2 = createIcon(SourceCheckCircle2)
export const CheckCircleIcon = createIcon(SourceCheckCircleIcon)
export const CheckIcon = createIcon(SourceCheckIcon)
export const ChartNoAxesCombined = createIcon(SourceChartNoAxesCombined)
export const ChevronDown = createIcon(SourceChevronDown)
export const ChevronDownIcon = createIcon(SourceChevronDownIcon)
export const ChevronLeft = createIcon(SourceChevronLeft)
export const ChevronRight = createIcon(SourceChevronRight)
export const ChevronRightIcon = createIcon(SourceChevronRightIcon)
export const ChevronUpIcon = createIcon(SourceChevronUpIcon)
export const CircleIcon = createIcon(SourceCircleIcon)
export const CircleHelp = createIcon(SourceCircleHelp)
export const Clock = createIcon(SourceClock)
export const Code = createIcon(SourceCode)
export const Command = createIcon(SourceCommand)
export const Copy = createIcon(SourceCopy)
export const Undo2 = createIcon(SourceUndo2)
export const Scissors = createIcon(SourceScissors)
export const Redo2 = createIcon(SourceRedo2)
export const Maximize2 = createIcon(SourceMaximize2)
export const Grip = createIcon(SourceGrip)
export const ClipboardPaste = createIcon(SourceClipboardPaste)
export const Database = createIcon(SourceDatabase)
export const Download = createIcon(SourceDownload)
export const Edit = createIcon(SourceEdit)
export const Edit2 = createIcon(SourceEdit2)
export const Edit3 = createIcon(SourceEdit3)
export const ExternalLink = createIcon(SourceExternalLink)
export const EyeOff = createIcon(SourceEyeOff)
export const FileEdit = createIcon(SourceFileEdit)
export const FileIcon = createIcon(SourceFileIcon)
export const FileQuestion = createIcon(SourceFileQuestion)
export const FileText = createIcon(SourceFileText)
export const FileTextIcon = createIcon(SourceFileTextIcon)
export const FolderOpen = createIcon(SourceFolderOpen)
export const Headphones = createIcon(SourceHeadphones)
export const InfoIcon = createIcon(SourceInfoIcon)
export const Key = createIcon(SourceKey)
export const Languages = createIcon(SourceLanguages)
export const LayoutGrid = createIcon(SourceLayoutGrid)
export const LayoutTemplate = createIcon(SourceLayoutTemplate)
export const Lightbulb = createIcon(SourceLightbulb)
export const Link = createIcon(SourceLink)
export const Link2 = createIcon(SourceLink2)
export const LinkIcon = createIcon(SourceLinkIcon)
export const List = createIcon(SourceList)
export const ListChecks = createIcon(SourceListChecks)
export const Loader2 = createIcon(SourceLoader2)
export const LoaderIcon = createIcon(SourceLoaderIcon)
export const LogOut = createIcon(SourceLogOut)
export const Menu = createIcon(SourceMenu)
export const MessageCircleQuestion = createIcon(SourceMessageCircleQuestion)
export const MessageSquare = createIcon(SourceMessageSquare)
export const Mic = createIcon(SourceMic)
export const Monitor = createIcon(SourceMonitor)
export const Moon = createIcon(SourceMoon)
export const MoreHorizontal = createIcon(SourceMoreHorizontal)
export const MoreVertical = createIcon(SourceMoreVertical)
export const Paperclip = createIcon(SourcePaperclip)
export const Play = createIcon(SourcePlay)
export const Plug = createIcon(SourcePlug)
export const Plus = createIcon(SourcePlus)
export const PlusIcon = createIcon(SourcePlusIcon)
export const RefreshCcw = createIcon(SourceRefreshCcw)
export const RefreshCw = createIcon(SourceRefreshCw)
export const Save = createIcon(SourceSave)
export const Search = createIcon(SourceSearch)
export const SearchIcon = createIcon(SourceSearchIcon)
export const Send = createIcon(SourceSend)
export const Server = createIcon(SourceServer)
export const Settings = createIcon(SourceSettings)
export const Settings2 = createIcon(SourceSettings2)
export const SlidersHorizontal = createIcon(SourceSlidersHorizontal)
export const ShieldAlert = createIcon(SourceShieldAlert)
export const Shuffle = createIcon(SourceShuffle)
export const Sparkles = createIcon(SourceSparkles)
export const StickyNote = createIcon(SourceStickyNote)
export const Sun = createIcon(SourceSun)
export const Trash2 = createIcon(SourceTrash2)
export const Unlink = createIcon(SourceUnlink)
export const Upload = createIcon(SourceUpload)
export const User = createIcon(SourceUser)
export const Users = createIcon(SourceUsers)
export const Volume2 = createIcon(SourceVolume2)
export const Wand2 = createIcon(SourceWand2)
export const Wrench = createIcon(SourceWrench)
export const X = createIcon(SourceX)
export const XCircle = createIcon(SourceXCircle)
export const XCircleIcon = createIcon(SourceXCircleIcon)
