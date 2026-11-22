import { CommentIcon, SendIcon } from "./icons";

interface ActionBarProps {
  onComment: () => void;
  onSubmit: () => void;
  canSubmit: boolean;
}

/** Fixed bottom bar of the mobile layout: the two things a reviewer does most. Honors the safe-area insets in CSS. */
export function ActionBar({ onComment, onSubmit, canSubmit }: ActionBarProps) {
  return (
    <nav className="action-bar" aria-label="Review actions">
      <button className="btn primary big" onClick={onComment} aria-label="Comment here" title="Comment at the playhead">
        <CommentIcon /> + Comment here
      </button>
      <button className="btn big" onClick={onSubmit} disabled={!canSubmit} aria-label="Submit round" title={canSubmit ? "Send everything to the agent" : "This review was already sent"}>
        <SendIcon /> Submit round
      </button>
    </nav>
  );
}
