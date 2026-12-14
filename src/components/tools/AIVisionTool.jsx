import { useEffect, useId, useRef, useState } from 'react';
import { Check, Copy, ImagePlus, MessageSquare, Paperclip, Plus, Send, Trash2, UploadCloud, X } from 'lucide-react';
import Badge from '../ui/Badge';
import Button from '../ui/Button';
import Card from '../ui/Card';
import Icon from '../ui/Icon';
import { inputClass } from '../ui/formStyles';

const ACCEPTED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const SUGGESTIONS = ['Explain an image', 'Summarize a book for research', 'Translate a book'];

/**
 * Placeholder reply. Replace `getAssistantReply` with a real call to your backend
 * (for example `fetch('/api/vision/chat', { method: 'POST', body: ... })`).
 */
function getAssistantReply({ text, hasImage }) {
  if (!hasImage) {
    return 'Upload a jpg, png, or webp image to start. Once an image is attached, I can describe it, explain it, or answer questions about it.';
  }
  const request = text.trim() ? `You asked: "${text.trim()}".` : 'You attached an image without a question.';
  return `${request} Connect the vision backend to receive a real analysis of this image.`;
}

export default function AIVisionTool() {
  const [image, setImage] = useState(null); // { url, name }
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [error, setError] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const [status, setStatus] = useState('idle'); // idle | loading
  const [copiedId, setCopiedId] = useState(null);
  const fileInputRef = useRef(null);
  const threadEndRef = useRef(null);
  const inputId = useId();

  // Release the object URL when the image changes or the page unmounts.
  useEffect(() => {
    return () => {
      if (image?.url) URL.revokeObjectURL(image.url);
    };
  }, [image]);

  // Keep the newest message in view.
  useEffect(() => {
    threadEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages, status]);

  const handleFile = (file) => {
    if (!file) return;
    if (!ACCEPTED_TYPES.includes(file.type)) {
      setError('Only jpg, png and webp images are accepted.');
      return;
    }
    setError('');
    setImage({ url: URL.createObjectURL(file), name: file.name });
  };

  const handleDrop = (event) => {
    event.preventDefault();
    setIsDragging(false);
    handleFile(event.dataTransfer.files?.[0]);
  };

  const handleRemoveImage = () => {
    setImage(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleSend = (event) => {
    event?.preventDefault();
    const text = input.trim();
    if (!text && !image) {
      setError('Upload an image or type a message to continue.');
      return;
    }
    if (status === 'loading') return;

    setError('');
    const userMessage = {
      id: crypto.randomUUID(),
      role: 'user',
      text,
      image: image?.url ?? null,
    };
    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setStatus('loading');

    setTimeout(() => {
      setMessages((prev) => [
        ...prev,
        {
          id: crypto.randomUUID(),
          role: 'assistant',
          text: getAssistantReply({ text, hasImage: Boolean(image) }),
        },
      ]);
      setStatus('idle');
    }, 900);
  };

  const handleKeyDown = (event) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      handleSend(event);
    }
  };

  const handleCopy = async (message) => {
    try {
      await navigator.clipboard.writeText(message.text);
      setCopiedId(message.id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      setError('Copy failed. Please select the text and copy it manually.');
    }
  };

  const handleNewConversation = () => {
    setMessages([]);
    setInput('');
    setError('');
    setStatus('idle');
    handleRemoveImage();
  };

  return (
    <>
        <div className="grid gap-6 lg:grid-cols-[280px_1fr]">
          {/* Conversation list */}
          <Card className="flex flex-col p-4">
            <div className="flex items-center gap-2">
              <Button
                variant="primary"
                size="md"
                fullWidth
                leftIcon={Plus}
                onClick={handleNewConversation}
              >
                New conversation
              </Button>
            </div>

            <ul className="mt-4 flex flex-col gap-1" aria-label="Conversations">
              <li>
                <button
                  type="button"
                  aria-current="true"
                  className="focus-ring flex w-full items-start gap-3 rounded-xl bg-primary-50 px-3 py-3 text-left dark:bg-primary-500/10"
                >
                  <Icon icon={MessageSquare} size="sm" className="mt-0.5 text-primary-600 dark:text-primary-400" />
                  <span className="min-w-0">
                    <span className="block text-sm font-semibold text-slate-900 dark:text-white">VisionAI Chat</span>
                    <span className="block text-xs text-slate-500 dark:text-slate-400">
                      {messages.length > 0 ? `${messages.length} messages` : 'No messages yet'}
                    </span>
                  </span>
                </button>
              </li>
            </ul>

            <div className="mt-auto pt-6">
              <Badge>Image Expert</Badge>
            </div>
          </Card>

          {/* Chat panel */}
          <Card className="flex min-h-[600px] flex-col overflow-hidden p-0">
            <div className="flex items-center justify-between gap-4 border-b border-slate-200 px-5 py-4 dark:border-slate-800">
              <div className="flex items-center gap-3">
                <span
                  aria-hidden="true"
                  className="h-10 w-10 rounded-full bg-gradient-to-br from-pink-400 via-purple-500 to-cyan-400"
                />
                <div>
                  <p className="text-sm font-semibold text-slate-900 dark:text-white">VisionAI</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Image Expert</p>
                </div>
              </div>
              {messages.length > 0 && (
                <Button variant="ghost" size="sm" leftIcon={Trash2} onClick={handleNewConversation}>
                  Clear
                </Button>
              )}
            </div>

            {/* Thread */}
            <div className="flex flex-1 flex-col gap-4 overflow-y-auto p-5" aria-live="polite">
              {messages.length === 0 && (
                <div className="flex flex-col items-center gap-3 pt-2">
                  {SUGGESTIONS.map((suggestion) => (
                    <button
                      key={suggestion}
                      type="button"
                      onClick={() => setInput(suggestion)}
                      className="focus-ring rounded-full bg-primary-100 px-5 py-2 text-sm font-medium text-primary-800 transition-colors hover:bg-primary-200 dark:bg-primary-500/20 dark:text-primary-200 dark:hover:bg-primary-500/30"
                    >
                      {suggestion}
                    </button>
                  ))}
                </div>
              )}

              {messages.map((message) =>
                message.role === 'user' ? (
                  <div key={message.id} className="flex flex-col items-end gap-2">
                    {message.image && (
                      <img
                        src={message.image}
                        alt="Uploaded"
                        className="max-h-56 max-w-xs rounded-xl border border-slate-200 object-cover dark:border-slate-700"
                      />
                    )}
                    {message.text && (
                      <p className="max-w-[80%] rounded-2xl rounded-br-sm bg-primary-600 px-4 py-2.5 text-sm text-white">
                        {message.text}
                      </p>
                    )}
                  </div>
                ) : (
                  <div key={message.id} className="flex max-w-[80%] flex-col items-start gap-1">
                    <p className="rounded-2xl rounded-bl-sm bg-slate-100 px-4 py-2.5 text-sm text-slate-800 dark:bg-slate-800 dark:text-slate-100">
                      {message.text}
                    </p>
                    <button
                      type="button"
                      onClick={() => handleCopy(message)}
                      className="focus-ring inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
                    >
                      <Icon icon={copiedId === message.id ? Check : Copy} size="sm" />
                      {copiedId === message.id ? 'Copied' : 'Copy'}
                    </button>
                  </div>
                )
              )}

              {status === 'loading' && (
                <p className="animate-pulse text-sm text-slate-500 dark:text-slate-400" role="status">
                  VisionAI is thinking…
                </p>
              )}
              <div ref={threadEndRef} />
            </div>

            {/* Upload zone (shown until an image is attached) */}
            {!image && (
              <div className="px-5 pb-4">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  onDragOver={(e) => {
                    e.preventDefault();
                    setIsDragging(true);
                  }}
                  onDragLeave={() => setIsDragging(false)}
                  onDrop={handleDrop}
                  className={`focus-ring flex w-full flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed px-6 py-8 text-center transition-colors ${
                    isDragging
                      ? 'border-primary-500 bg-primary-50 dark:bg-primary-500/10'
                      : 'border-slate-300 hover:border-primary-400 dark:border-slate-700'
                  }`}
                >
                  <Icon icon={UploadCloud} size="lg" className="text-slate-500 dark:text-slate-400" />
                  <span className="text-sm font-semibold text-slate-900 dark:text-white">
                    Drop your image here or browse
                  </span>
                  <span className="text-xs text-slate-500 dark:text-slate-400">
                    (Only jpg, png and webp will be accepted)
                  </span>
                </button>
              </div>
            )}

            {/* Attached image preview */}
            {image && (
              <div className="flex items-center gap-3 border-t border-slate-200 px-5 py-3 dark:border-slate-800">
                <img src={image.url} alt="Attached preview" className="h-12 w-12 rounded-lg object-cover" />
                <span className="min-w-0 flex-1 truncate text-sm text-slate-700 dark:text-slate-300">{image.name}</span>
                <button
                  type="button"
                  onClick={handleRemoveImage}
                  aria-label="Remove image"
                  className="focus-ring rounded-md p-1 text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
                >
                  <Icon icon={X} size="sm" />
                </button>
              </div>
            )}

            {error && (
              <p role="alert" className="px-5 pb-2 text-sm text-red-600 dark:text-red-400">
                {error}
              </p>
            )}

            {/* Composer */}
            <form
              noValidate
              onSubmit={handleSend}
              className="flex items-end gap-2 border-t border-slate-200 p-4 dark:border-slate-800"
            >
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="sr-only"
                tabIndex={-1}
                onChange={(e) => handleFile(e.target.files?.[0])}
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                aria-label="Attach image"
                className="focus-ring inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary-50 text-primary-700 hover:bg-primary-100 dark:bg-primary-500/10 dark:text-primary-300 dark:hover:bg-primary-500/20"
              >
                <Icon icon={Paperclip} size="md" />
              </button>

              <label htmlFor={inputId} className="sr-only">
                Type a message
              </label>
              <textarea
                id={inputId}
                rows={1}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Type a message"
                className={`${inputClass(false)} max-h-40 min-h-11 flex-1 resize-none py-2.5`}
              />

              <Button
                type="submit"
                size="md"
                disabled={status === 'loading'}
                aria-label="Send message"
                className="h-11 w-11 shrink-0 px-0"
              >
                <Icon icon={Send} size="md" />
              </Button>
            </form>
          </Card>
        </div>

        <p className="mt-6 flex items-center justify-center gap-2 text-xs text-slate-500 dark:text-slate-400">
          <Icon icon={ImagePlus} size="sm" />
          Image analysis responses are placeholders until the vision backend is connected.
        </p>
    </>
  );
}
