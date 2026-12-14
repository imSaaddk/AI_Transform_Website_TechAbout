import { useEffect, useId, useRef, useState } from 'react';
import { Check, Copy, Sparkles, Terminal, Wand2 } from 'lucide-react';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import Icon from '../components/ui/Icon';
import PageHeader from '../components/ui/PageHeader';
import Section from '../components/ui/Section';
import { inputClass } from '../components/ui/formStyles';
import useDocumentMeta from '../hooks/useDocumentMeta';

const LANGUAGES = ['JavaScript', 'TypeScript', 'Python', 'Java', 'C#', 'Go'];
const COMPLEXITY = ['Simple', 'Standard', 'Production-ready'];
const EXAMPLES = [
  'Create a REST API endpoint that returns paginated users',
  'Write a debounce hook for React',
  'Parse a CSV file and output total sales per region',
];

/**
 * Placeholder generator. Replace `generateCode` with a real call to your backend
 * (for example `fetch('/api/code/generate', { method: 'POST', body: ... })`).
 */
function generateCode({ prompt, language, complexity }) {
  const comment = language === 'Python' ? '#' : '//';
  return [
    `${comment} Task: ${prompt}`,
    `${comment} Language: ${language} | Level: ${complexity}`,
    `${comment} Preview output. Connect the generator backend to produce real code.`,
    '',
    language === 'Python'
      ? 'def solve(input_data):\n    """Starter implementation."""\n    result = input_data\n    return result'
      : 'export function solve(input) {\n  // Starter implementation.\n  const result = input;\n  return result;\n}',
  ].join('\n');
}

export default function AICodeGenerator() {
  useDocumentMeta({
    title: 'AI Code Generator',
    description: 'Describe what you need in plain language and generate starter code in seconds.',
  });

  const [prompt, setPrompt] = useState('');
  const [language, setLanguage] = useState(LANGUAGES[0]);
  const [complexity, setComplexity] = useState(COMPLEXITY[1]);
  const [status, setStatus] = useState('idle'); // idle | loading | done
  const [output, setOutput] = useState('');
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState('');
  const outputRef = useRef(null);
  const promptId = useId();
  const languageId = useId();
  const complexityId = useId();

  useEffect(() => {
    if (status === 'done') outputRef.current?.focus();
  }, [status]);

  const handleGenerate = (event) => {
    event.preventDefault();
    if (!prompt.trim()) {
      setError('Please describe the code you need.');
      return;
    }
    setError('');
    setStatus('loading');
    setTimeout(() => {
      setOutput(generateCode({ prompt: prompt.trim(), language, complexity }));
      setStatus('done');
    }, 900);
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(output);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setError('Copy failed. Please select the code and copy it manually.');
    }
  };

  return (
    <>
      <PageHeader
        eyebrow="Development"
        title="AI Code Generator"
        description="Describe what you need in plain language. Choose a language and level of detail, then generate starter code you can review and use."
      />

      <Section>
        <div className="grid gap-8 lg:grid-cols-5">
          {/* Input panel */}
          <Card className="p-6 sm:p-8 lg:col-span-2">
            <form noValidate onSubmit={handleGenerate} className="flex flex-col gap-6">
              <div>
                <label htmlFor={promptId} className="block text-sm font-semibold text-slate-900 dark:text-white">
                  What do you want to build?
                </label>
                <textarea
                  id={promptId}
                  rows={6}
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  placeholder="e.g. Create a login form with email validation in React"
                  aria-invalid={Boolean(error)}
                  aria-describedby={error ? `${promptId}-error` : undefined}
                  className={`${inputClass(Boolean(error))} mt-2 resize-y`}
                />
                {error && (
                  <p id={`${promptId}-error`} role="alert" className="mt-2 text-sm text-red-600 dark:text-red-400">
                    {error}
                  </p>
                )}
              </div>

              <div>
                <p className="text-sm font-semibold text-slate-900 dark:text-white">Try an example</p>
                <div className="mt-3 flex flex-col gap-2">
                  {EXAMPLES.map((example) => (
                    <button
                      key={example}
                      type="button"
                      onClick={() => setPrompt(example)}
                      className="focus-ring rounded-lg px-3 py-2 text-left text-sm text-slate-700 ring-1 ring-inset ring-slate-300 transition-colors hover:bg-slate-50 dark:text-slate-300 dark:ring-slate-700 dark:hover:bg-slate-800"
                    >
                      {example}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
                <div>
                  <label htmlFor={languageId} className="block text-sm font-semibold text-slate-900 dark:text-white">
                    Language
                  </label>
                  <select
                    id={languageId}
                    value={language}
                    onChange={(e) => setLanguage(e.target.value)}
                    className={`${inputClass(false)} mt-2`}
                  >
                    {LANGUAGES.map((item) => (
                      <option key={item}>{item}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor={complexityId} className="block text-sm font-semibold text-slate-900 dark:text-white">
                    Detail level
                  </label>
                  <select
                    id={complexityId}
                    value={complexity}
                    onChange={(e) => setComplexity(e.target.value)}
                    className={`${inputClass(false)} mt-2`}
                  >
                    {COMPLEXITY.map((item) => (
                      <option key={item}>{item}</option>
                    ))}
                  </select>
                </div>
              </div>

              <Button type="submit" size="lg" fullWidth loading={status === 'loading'} leftIcon={Wand2}>
                {status === 'loading' ? 'Generating…' : 'Generate code'}
              </Button>
            </form>
          </Card>

          {/* Output panel */}
          <Card className="flex min-h-[420px] flex-col overflow-hidden p-0 lg:col-span-3">
            <div className="flex items-center justify-between gap-4 border-b border-slate-200 px-5 py-3 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <Icon icon={Terminal} size="sm" className="text-primary-600 dark:text-primary-400" />
                <span className="text-sm font-semibold text-slate-900 dark:text-white">Output</span>
                {status === 'done' && <Badge>{language}</Badge>}
              </div>
              {status === 'done' && (
                <Button variant="secondary" size="sm" onClick={handleCopy} leftIcon={copied ? Check : Copy}>
                  {copied ? 'Copied' : 'Copy'}
                </Button>
              )}
            </div>

            <div className="flex flex-1 flex-col">
              {status === 'idle' && (
                <div className="flex flex-1 flex-col items-center justify-center gap-3 p-8 text-center">
                  <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-primary-50 text-primary-600 dark:bg-primary-500/10 dark:text-primary-400">
                    <Icon icon={Sparkles} size="lg" />
                  </span>
                  <p className="text-sm text-slate-600 dark:text-slate-400">
                    Your generated code will appear here.
                  </p>
                </div>
              )}

              {status === 'loading' && (
                <div className="flex flex-1 items-center justify-center p-8">
                  <p className="animate-pulse text-sm text-slate-600 dark:text-slate-400" role="status">
                    Generating your code…
                  </p>
                </div>
              )}

              {status === 'done' && (
                <pre
                  ref={outputRef}
                  tabIndex={-1}
                  aria-label="Generated code"
                  className="focus-ring max-h-[560px] flex-1 overflow-auto bg-slate-950 p-5 text-sm leading-relaxed text-slate-100"
                >
                  <code>{output}</code>
                </pre>
              )}
            </div>
          </Card>
        </div>
      </Section>
    </>
  );
}
