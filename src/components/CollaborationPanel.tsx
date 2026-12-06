'use client';

import { FormEvent, useCallback, useEffect, useRef, useState } from 'react';
import type { Session } from '@supabase/supabase-js';
import { Check, Copy, X } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { ParsedCode } from '@/types';

interface CollaborationPanelProps {
  code: ParsedCode;
  onCodeChange: (code: ParsedCode) => void;
  isOpen: boolean;
  onClose: () => void;
}

interface CollaborationProject {
  id: string;
  owner_id: string;
  document: ParsedCode;
}

export default function CollaborationPanel({
  code,
  onCodeChange,
  isOpen,
  onClose,
}: CollaborationPanelProps) {
  const [session, setSession] = useState<Session | null>(null);
  const [email, setEmail] = useState('');
  const [authLinkSent, setAuthLinkSent] = useState(false);
  const [projectId, setProjectId] = useState<string | null>(null);
  const [ownerId, setOwnerId] = useState<string | null>(null);
  const [loadedProjectId, setLoadedProjectId] = useState<string | null>(null);
  const [shareLink, setShareLink] = useState('');
  const [copied, setCopied] = useState(false);
  const [saveStatus, setSaveStatus] = useState('');
  const [error, setError] = useState('');
  const lastSyncedDocument = useRef('');
  const inviteInProgress = useRef<string | null>(null);

  useEffect(() => {
    let isMounted = true;
    supabase.auth.getSession().then(({ data, error: sessionError }) => {
      if (!isMounted) return;
      if (sessionError) setError(sessionError.message);
      setSession(data.session);
    });

    const { data: authListener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      setError('');
      if (!nextSession) {
        setProjectId(null);
        setLoadedProjectId(null);
      }
    });

    return () => {
      isMounted = false;
      authListener.subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (!session) return;
    const params = new URLSearchParams(window.location.search);
    const inviteToken = params.get('invite');
    const queryProjectId = params.get('project');

    if (inviteToken) {
      if (inviteInProgress.current === inviteToken) return;
      inviteInProgress.current = inviteToken;
      supabase.rpc('accept_project_invite', { p_token: inviteToken }).then(({ data, error: inviteError }) => {
        if (inviteError) {
          setError(inviteError.message);
          inviteInProgress.current = null;
          return;
        }
        const acceptedProjectId = data as string;
        setProjectId(acceptedProjectId);
        params.delete('invite');
        params.set('project', acceptedProjectId);
        window.history.replaceState(null, '', `${window.location.pathname}?${params.toString()}`);
      });
      return;
    }

    if (queryProjectId) setProjectId(queryProjectId);
  }, [session]);

  useEffect(() => {
    if (!projectId || !session) return;
    let isActive = true;

    const loadProject = async () => {
      const { data, error: loadError } = await supabase
        .from('collaborative_projects')
        .select('id, owner_id, document')
        .eq('id', projectId)
        .single();

      if (!isActive) return;
      if (loadError) {
        setError(loadError.message);
        return;
      }

      const project = data as CollaborationProject;
      const loadedDocument = project.document;
      if (!loadedDocument || typeof loadedDocument.fullHtml !== 'string') {
        setError('The shared project has an invalid document.');
        return;
      }

      const serialized = JSON.stringify(loadedDocument);
      lastSyncedDocument.current = serialized;
      setOwnerId(project.owner_id);
      setLoadedProjectId(project.id);
      onCodeChange(loadedDocument);
      setError('');
    };

    const channel = supabase
      .channel(`collaborative-project-${projectId}`)
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'collaborative_projects',
          filter: `id=eq.${projectId}`,
        },
        (payload) => {
          const project = payload.new as CollaborationProject;
          if (!project.document || typeof project.document.fullHtml !== 'string') return;
          const serialized = JSON.stringify(project.document);
          if (serialized === lastSyncedDocument.current) return;
          lastSyncedDocument.current = serialized;
          onCodeChange(project.document);
          setSaveStatus('Live update received');
        }
      )
      .subscribe((status, subscriptionError) => {
        if (status === 'SUBSCRIBED') void loadProject();
        if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') {
          setError(subscriptionError?.message || 'Could not connect to live updates.');
        }
      });

    return () => {
      isActive = false;
      setLoadedProjectId(null);
      void supabase.removeChannel(channel);
    };
  }, [projectId, session, onCodeChange]);

  useEffect(() => {
    if (!projectId || loadedProjectId !== projectId || !session) return;
    const serialized = JSON.stringify(code);
    if (serialized === lastSyncedDocument.current) return;

    const timeout = window.setTimeout(async () => {
      setSaveStatus('Saving…');
      const { error: saveError } = await supabase
        .from('collaborative_projects')
        .update({ document: code, updated_at: new Date().toISOString() })
        .eq('id', projectId);

      if (saveError) {
        setError(saveError.message);
        setSaveStatus('Save failed');
        return;
      }

      lastSyncedDocument.current = serialized;
      setError('');
      setSaveStatus('Saved');
    }, 500);

    return () => window.clearTimeout(timeout);
  }, [code, loadedProjectId, projectId, session]);

  const handleSignIn = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError('');
    const { error: signInError } = await supabase.auth.signInWithOtp({
      email: email.trim(),
      options: { emailRedirectTo: window.location.href },
    });
    if (signInError) {
      setError(signInError.message);
      return;
    }
    setAuthLinkSent(true);
  };

  const handleAnonymousSignIn = async () => {
    setError('');
    const { error: signInError } = await supabase.auth.signInAnonymously();
    if (signInError) setError(signInError.message);
  };

  const startProject = async () => {
    if (!session) return;
    setError('');
    const { data, error: createError } = await supabase
      .from('collaborative_projects')
      .insert({ owner_id: session.user.id, document: code })
      .select('id, owner_id')
      .single();

    if (createError) {
      setError(createError.message);
      return;
    }

    const createdProject = data as { id: string; owner_id: string };
    lastSyncedDocument.current = JSON.stringify(code);
    setOwnerId(createdProject.owner_id);
    setLoadedProjectId(createdProject.id);
    setProjectId(createdProject.id);
    const params = new URLSearchParams(window.location.search);
    params.delete('invite');
    params.set('project', createdProject.id);
    window.history.replaceState(null, '', `${window.location.pathname}?${params.toString()}`);
  };

  const signOut = async () => {
    const { error: signOutError } = await supabase.auth.signOut();
    if (signOutError) setError(signOutError.message);
  };

  const createInvite = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!projectId || !session) return;
    setError('');
    const token = crypto.randomUUID();
    const { error: inviteError } = await supabase.from('project_invites').insert({
      project_id: projectId,
      created_by: session.user.id,
      token,
    });

    if (inviteError) {
      setError(inviteError.message);
      return;
    }

    setShareLink(`${window.location.origin}${window.location.pathname}?invite=${token}`);
  };

  const copyShareLink = useCallback(async () => {
    if (!shareLink) return;
    try {
      await navigator.clipboard.writeText(shareLink);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch (copyError) {
      setError(copyError instanceof Error ? copyError.message : 'Could not copy the invite link.');
    }
  }, [shareLink]);

  const whatsappLink = shareLink
    ? `https://wa.me/?text=${encodeURIComponent(`Join my project and collaborate live: ${shareLink}`)}`
    : '';

  if (!isOpen) return null;

  const isOwner = session?.user.id === ownerId;

  return (
    <div className="collaboration-backdrop" onMouseDown={(event) => {
      if (event.target === event.currentTarget) onClose();
    }}>
      <section className="collaboration-dialog" role="dialog" aria-modal="true" aria-labelledby="collaboration-title">
        <div className="collaboration-heading">
          <div>
            <h2 id="collaboration-title">Collaborate on this project</h2>
            <p>Invite a friend to edit with you. Changes sync and save automatically.</p>
          </div>
          <button className="btn-icon" onClick={onClose} aria-label="Close collaboration dialog">
            <X size={18} />
          </button>
        </div>

        {error && <p className="collaboration-error" role="alert">{error}</p>}

        {!session ? (
          <>
            <div className="collaboration-form">
              <button
                className="btn-icon btn-icon-label btn-primary-outline collaboration-action"
                type="button"
                onClick={handleAnonymousSignIn}
              >
                Continue without email
              </button>
              <p className="collaboration-hint">
                Anonymous access stays on this browser. Don't sign out or clear its site data, or you may lose access.
              </p>
            </div>
            <form className="collaboration-form collaboration-email-form" onSubmit={handleSignIn}>
              <label htmlFor="collaboration-email">Or sign in with email</label>
              <input
                id="collaboration-email"
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="you@example.com"
                required
              />
              <button className="btn-icon btn-icon-label btn-primary-outline collaboration-action" type="submit">
                Email me a sign-in link
              </button>
              {authLinkSent && <p className="collaboration-hint">Check your inbox for the sign-in link.</p>}
            </form>
          </>
        ) : projectId ? (
          <>
            <div className="collaboration-status">
              <span className="collaboration-status-label">
                <span className="collaboration-live-dot" />
                <span>{saveStatus || 'Connected to shared project'}</span>
              </span>
              {!session.user.is_anonymous && (
                <button className="collaboration-signout" onClick={signOut}>Sign out</button>
              )}
            </div>
            {isOwner ? (
              <form className="collaboration-form" onSubmit={createInvite}>
                <p className="collaboration-form-label">Invite a friend with a link</p>
                <button className="btn-icon btn-icon-label btn-primary-outline collaboration-action" type="submit">
                  Create invite link
                </button>
                {shareLink && (
                  <>
                    <div className="collaboration-share-link">
                      <span>{shareLink}</span>
                      <button className="btn-icon" type="button" onClick={copyShareLink} aria-label="Copy invite link">
                        {copied ? <Check size={16} /> : <Copy size={16} />}
                      </button>
                    </div>
                    <a
                      className="btn-icon btn-icon-label btn-primary-outline collaboration-action"
                      href={whatsappLink}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      Share on WhatsApp
                    </a>
                  </>
                )}
                <p className="collaboration-hint">
                  Anyone with the link can join. It expires in 7 days and can be used once.
                </p>
              </form>
            ) : (
              <p className="collaboration-hint">You can edit this project. Changes are shared with its owner.</p>
            )}
          </>
        ) : (
          <div className="collaboration-form">
            <p>Start a shared project from the code currently open in your editor.</p>
            <button className="btn-icon btn-primary-outline" onClick={startProject}>Start collaborating</button>
          </div>
        )}
      </section>
    </div>
  );
}
