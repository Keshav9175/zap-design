import { useState } from 'react';
import { CalendarCheck, Check, Eye, FileText, FlaskConical, Mic, Paperclip, Reply, Sparkles, ThumbsUp } from 'lucide-react';
import {
  AudioPlayer, Button, Chat, ChatDay, Comment, CommentThread, Composer, Mention, Message, Notification,
  NotificationList, Reaction, Reactions, RichTextEditor, Text, Transcript, TranscriptLine, VideoCall, useToast,
} from '@/zapkart';
import { DoDont, Example, Note, Sub } from '../components/Example';
import type { DocGroup } from '../types';

/* Chat ---------------------------------------------------------------------- */

function ChatDemo() {
  const [sent, setSent] = useState<string[]>([]);
  const [draft, setDraft] = useState('');
  return (
    <>
      <Chat label="Conversation with Maria Delgado">
        <ChatDay>Today</ChatDay>
        <Message author="Maria Delgado" meta="Maria Delgado · 9:12 AM">
          Hi, can I get my metformin refilled? I have 3 days left.
        </Message>
        <Message from="ai" author="Copilot" meta="Copilot draft">
          Suggested reply: refill sent to Walgreens #04821; A1c lab is overdue — offer a lab slot.
        </Message>
        <Message from="out" author="Dr. Hannah Lee" meta="Read 9:20 AM">
          Done — 90-day refill sent to your Walgreens. You're also due for an A1c; want a lab slot Thursday at 8 AM?
        </Message>
        {sent.map((text, i) => (
          <Message key={i} from="out" author="Dr. Hannah Lee" meta="Sent just now">
            {text}
          </Message>
        ))}
        <Message author="Maria Delgado" typing />
      </Chat>
      <Composer
        value={draft}
        onChange={setDraft}
        onSend={(text) => setSent((s) => [...s, text])}
        showShortcut
        tools={
          <>
            <Button variant="ghost" size="sm" iconOnly icon={Paperclip} aria-label="Attach" />
            <Button variant="ghost" size="sm" iconOnly icon={Mic} aria-label="Dictate" />
            <Button
              variant="ai"
              size="sm"
              icon={Sparkles}
              onClick={() => setDraft('Thursday at 8 AM is booked for your A1c at the Elm Street lab. No fasting needed.')}
            >
              Draft reply
            </Button>
          </>
        }
      />
    </>
  );
}

function ChatSection() {
  return (
    <>
      <Example col>
        <ChatDemo />
      </Example>
      <Note>Ctrl / ⌘ + Enter sends; plain Enter adds a new line, so clinicians can write multi-paragraph replies safely.</Note>
      <DoDont
        do={['Mark AI drafts with from="ai" until a person sends them.', 'Put the read receipt or time in meta, not in the bubble.']}
        dont={['Send AI text without a person reviewing it.', 'Use blue bubbles for anything but the current user.']}
      />
    </>
  );
}

/* Comments ------------------------------------------------------------------ */

function CommentsDemo() {
  const [replies, setReplies] = useState<string[]>([]);
  const [replying, setReplying] = useState(false);
  return (
    <CommentThread
      label="Care team comments"
      reply={
        replying && (
          <Composer
            placeholder="Reply to the care team…"
            onSend={(text) => {
              setReplies((r) => [...r, text]);
              setReplying(false);
            }}
          />
        )
      }
    >
      <Comment
        author="Dr. Omar Haddad"
        time="2h ago"
        footer={
          <Reactions items={[{ id: 'agree', icon: Check, title: 'Agree', count: 1 }]} defaultValue={['agree']}>
            <Reaction icon={Reply} onClick={() => setReplying(true)}>Reply</Reaction>
          </Reactions>
        }
        replies={
          <>
            <Comment author="Dr. Hannah Lee" time="1h ago">
              Agreed. I'll order the repeat echo for March and loop in <Mention name="Priya Nair" />.
            </Comment>
            {replies.map((text, i) => (
              <Comment key={i} author="Dr. Hannah Lee" time="Just now">
                {text}
              </Comment>
            ))}
          </>
        }
      >
        <Mention name="Hannah Lee" /> echo looks stable. I'd keep the beta blocker and recheck in 3 months.
      </Comment>
    </CommentThread>
  );
}

function CommentsSection() {
  return (
    <>
      <Example col>
        <CommentsDemo />
      </Example>
      <Sub>Mentions and reactions</Sub>
      <Example>
        <Text>
          Can <Mention name="Cardiology" /> review before Friday?
        </Text>
        <Reactions
          items={[
            { id: 'agree', icon: ThumbsUp, title: 'Agree', count: 3 },
            { id: 'seen', icon: Eye, title: 'Seen', count: 5 },
          ]}
          defaultValue={['seen']}
        />
      </Example>
    </>
  );
}

/* Notifications ------------------------------------------------------------- */

function NotificationsDemo() {
  const [unread, setUnread] = useState(['lab', 'ai', 'msg']);
  const read = (id: string) => setUnread((u) => u.filter((x) => x !== id));
  return (
    <NotificationList unreadCount={unread.length} onMarkAllRead={() => setUnread([])}>
      <Notification icon={FlaskConical} tone="danger" time="4 min ago" unread={unread.includes('lab')} onClick={() => read('lab')}>
        <b>Critical lab result</b> for Robert Chen
      </Notification>
      <Notification icon={Sparkles} tone="ai" time="20 min ago" unread={unread.includes('ai')} onClick={() => read('ai')}>
        Copilot drafted <b>3 visit summaries</b>
      </Notification>
      <Notification person="Maria Delgado" time="38 min ago" unread={unread.includes('msg')} onClick={() => read('msg')}>
        Maria Delgado sent <b>a message</b> about her refill
      </Notification>
      <Notification icon={CalendarCheck} time="1h ago">
        Aisha Rahman <b>confirmed</b> Thursday 10:30 AM
      </Notification>
    </NotificationList>
  );
}

/* Rich text ----------------------------------------------------------------- */

function RteDemo() {
  const [words, setWords] = useState(31);
  return (
    <>
      <RichTextEditor
        label="Letter to Maria Delgado"
        placeholder="Write to the patient…"
        defaultValue={
          '<p>Hi Maria,</p><p>Your A1c came back at <b>7.2%</b>, down from 7.9% in June — great work. Here is the <a href="#rte">foot care sheet in Spanish</a> and a <a href="#rte">link to book</a> your next visit.</p>'
        }
        onChange={(html) => setWords(html.replace(/<[^>]+>/g, ' ').trim().split(/\s+/).filter(Boolean).length)}
        extraTools={<Button variant="ghost" size="sm" iconOnly icon={FileText} aria-label="Insert template" />}
        actions={<Button variant="ai" size="sm" icon={Sparkles}>Improve</Button>}
      />
      <Text variant="meta">{words} words</Text>
    </>
  );
}

/* Media --------------------------------------------------------------------- */

function VideoDemo() {
  const { toast } = useToast();
  return (
    <VideoCall
      name="Maria Delgado"
      onEnd={() => toast({ title: 'Call ended', text: 'Visit length 12:44' })}
      style={{ width: 380, maxWidth: '100%' }}
    />
  );
}

function MediaSection() {
  return (
    <Example style={{ alignItems: 'flex-start' }}>
      <AudioPlayer label="Voice message from Maria Delgado" duration={12} defaultTime={3} style={{ width: 320 }} />
      <VideoDemo />
    </Example>
  );
}

/* Transcript ---------------------------------------------------------------- */

function TranscriptSection() {
  return (
    <>
      <Example col>
        <Transcript label="Visit transcript" style={{ maxWidth: 480 }}>
          <TranscriptLine time="03:58" speaker="Dr. Lee">How have the evening doses been going since we talked in June?</TranscriptLine>
          <TranscriptLine time="04:06" speaker="Maria">Better. I miss maybe one a week, usually when I work late.</TranscriptLine>
          <TranscriptLine time="04:12" speaker="Maria" highlight="ai">
            I walk twenty minutes three times a week since October, and I stopped buying soda.
          </TranscriptLine>
          <TranscriptLine time="07:35" speaker="Maria">My feet burn at night, like pins and needles. Maybe a three out of ten.</TranscriptLine>
          <TranscriptLine time="12:44" speaker="Dr. Lee" live>
            Let's raise the lisinopril and recheck your kidney labs in two weeks.
          </TranscriptLine>
        </Transcript>
      </Example>
      <Note>
        highlight="ai" marks a line an AI suggestion was drawn from (pair it with "From transcript · 04:12"). Plain highlight
        marks a search match or the line under the playhead.
      </Note>
    </>
  );
}

const group: DocGroup = {
  title: 'Communication',
  sections: [
    {
      id: 'chat',
      title: 'Chat & composer',
      lead: 'Secure messaging between patients and the care team. Incoming messages sit left, the current user right in blue, AI drafts in violet until a person sends them. The composer grows with the text.',
      Render: ChatSection,
    },
    {
      id: 'comments',
      title: 'Comments',
      lead: 'Care-team discussion on a chart, order or note. Mention people to notify them; keep reactions to a small, agreed set.',
      Render: CommentsSection,
    },
    {
      id: 'notifications',
      title: 'Notifications panel',
      lead: 'One sentence per event with the actionable noun in bold. People get portraits, system events get an icon tile in a status tone. Opening an item marks it read.',
      Render: () => (
        <Example sunk>
          <NotificationsDemo />
        </Example>
      ),
    },
    {
      id: 'rte',
      title: 'Rich text editor',
      lead: 'For patient letters and portal messages that need light formatting. Bold, italic, underline, lists and links only — anything richer belongs in a document template.',
      Render: () => (
        <Example col>
          <RteDemo />
        </Example>
      ),
    },
    {
      id: 'media',
      title: 'Audio & video',
      lead: 'Voice messages and dictation get a scrubbable waveform. Video visits show the patient large, your own camera inset, and mic, camera and end-call controls underneath.',
      Render: MediaSection,
    },
    {
      id: 'transcript',
      title: 'Transcript',
      lead: 'Ambient-scribe and call transcripts. Timestamps let reviewers jump to the audio; the live line shows a caret while it is still being transcribed.',
      Render: TranscriptSection,
    },
  ],
};
export default group;
