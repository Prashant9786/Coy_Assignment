import { useCallback, useEffect, useRef, useState } from 'react';
import { getFeed, getMatches, sendSwipe, resetDemo } from './api.js';

const THRESHOLD = 110; // how far (px) a card must be dragged to count as a swipe
const clamp = (n) => Math.max(0, Math.min(1, n));

export default function Discover() {
  const [view, setView] = useState('swipe'); // 'swipe' | 'matches'
  const [cards, setCards] = useState(null); // null = loading
  const [matches, setMatches] = useState([]);
  const [newMatch, setNewMatch] = useState(null);
  const [error, setError] = useState('');

  const loadFeed = useCallback(async () => {
    try {
      setError('');
      setCards(await getFeed());
    } catch (e) {
      setError('Could not load profiles. Is the server running?');
      setCards([]);
    }
  }, []);

  const loadMatches = useCallback(async () => {
    try {
      setMatches(await getMatches());
    } catch {
      setError('Could not load matches.');
    }
  }, []);

  useEffect(() => {
    loadFeed();
    loadMatches();
  }, [loadFeed, loadMatches]);

  // Returns true if the card should leave the stack.
  async function handleSwipe(card, direction) {
    try {
      const res = await sendSwipe(card.id, direction);
      setCards((c) => c.filter((p) => p.id !== card.id));
      if (res.match) {
        setNewMatch(res.profile);
        loadMatches();
      }
      return true;
    } catch (e) {
      if (e.status === 409) {
        setCards((c) => c.filter((p) => p.id !== card.id)); // already swiped elsewhere
        return true;
      }
      setError('Swipe failed. Try again.');
      return false;
    }
  }

  async function handleReset() {
    await resetDemo();
    await loadFeed();
    await loadMatches();
  }

  return (
    <div className="discover">
      <header className="seg">
        <button className={view === 'swipe' ? 'on' : ''} onClick={() => setView('swipe')}>
          Swipe
        </button>
        <button
          className={view === 'matches' ? 'on' : ''}
          onClick={() => {
            setView('matches');
            loadMatches();
          }}
        >
          Matches{matches.length > 0 ? ` (${matches.length})` : ''}
        </button>
      </header>

      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}

      {view === 'swipe' ? (
        <Deck cards={cards} onSwipe={handleSwipe} paused={!!newMatch} onReset={handleReset} />
      ) : (
        <MatchList matches={matches} onGoSwipe={() => setView('swipe')} />
      )}

      {newMatch && (
        <MatchScreen
          profile={newMatch}
          onKeep={() => setNewMatch(null)}
          onView={() => {
            setNewMatch(null);
            setView('matches');
          }}
        />
      )}
    </div>
  );
}

function Deck({ cards, onSwipe, paused, onReset }) {
  const [x, setX] = useState(0);
  const [dragging, setDragging] = useState(false);
  const busy = useRef(false);
  const startX = useRef(0);

  const top = cards && cards[0];

  const fling = useCallback(
    (direction) => {
      if (busy.current || !top) return;
      busy.current = true;
      setDragging(false);
      setX(direction === 'like' ? 700 : -700);
      setTimeout(async () => {
        await onSwipe(top, direction);
        setX(0);
        busy.current = false;
      }, 250);
    },
    [top, onSwipe]
  );

  // Arrow keys on desktop.
  useEffect(() => {
    if (paused) return;
    const onKey = (e) => {
      if (e.key === 'ArrowRight') fling('like');
      if (e.key === 'ArrowLeft') fling('pass');
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [fling, paused]);

  if (cards === null) return <p className="note">Loading…</p>;

  if (!top) {
    return (
      <div className="empty">
        <h2>You've seen everyone for now</h2>
        <p>Check Matches to see who liked you back, or come back later for new profiles.</p>
        <button className="ghost" onClick={onReset}>
          Reset demo data
        </button>
      </div>
    );
  }

  const down = (e) => {
    if (busy.current) return;
    startX.current = e.clientX;
    setDragging(true);
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const move = (e) => {
    if (dragging) setX(e.clientX - startX.current);
  };
  const up = () => {
    if (!dragging) return;
    if (x > THRESHOLD) fling('like');
    else if (x < -THRESHOLD) fling('pass');
    else {
      setDragging(false);
      setX(0);
    }
  };

  return (
    <>
      <div className="stack">
        {cards
          .slice(0, 2)
          .reverse()
          .map((p) => {
            const isTop = p.id === top.id;
            return (
              <article
                key={p.id}
                className={'card' + (isTop && dragging ? ' dragging' : '')}
                style={
                  isTop
                    ? { transform: `translateX(${x}px) rotate(${x / 18}deg)` }
                    : { transform: 'scale(0.95) translateY(10px)' }
                }
                onPointerDown={isTop ? down : undefined}
                onPointerMove={isTop ? move : undefined}
                onPointerUp={isTop ? up : undefined}
                onPointerCancel={isTop ? up : undefined}
              >
                <img src={p.photo} alt={`Photo of ${p.name}`} draggable={false} />
                <div className="shade" />
                {isTop && (
                  <>
                    <span className="stamp like" style={{ opacity: clamp(x / THRESHOLD) }}>
                      Like
                    </span>
                    <span className="stamp pass" style={{ opacity: clamp(-x / THRESHOLD) }}>
                      Pass
                    </span>
                  </>
                )}
                <div className="info">
                  <h2>
                    {p.name}, {p.age}
                  </h2>
                  <p className="where">{p.city}</p>
                  <p className="bio">{p.bio}</p>
                  <ul>
                    {p.interests.map((i) => (
                      <li key={i}>{i}</li>
                    ))}
                  </ul>
                </div>
              </article>
            );
          })}
      </div>

      <div className="actions">
        <button className="round pass" onClick={() => fling('pass')} aria-label="Pass">
          ✕
        </button>
        <button className="round like" onClick={() => fling('like')} aria-label="Like">
          ♥
        </button>
      </div>
    </>
  );
}

function MatchList({ matches, onGoSwipe }) {
  if (matches.length === 0) {
    return (
      <div className="empty">
        <h2>No matches yet</h2>
        <p>A match appears only when you both like each other.</p>
        <button className="ghost" onClick={onGoSwipe}>
          Start swiping
        </button>
      </div>
    );
  }
  return (
    <ul className="matches">
      {matches.map((m) => (
        <li key={m.id}>
          <img src={m.photo} alt="" />
          <div>
            <strong>
              {m.name}, {m.age}
            </strong>
            <span>{m.city}</span>
          </div>
        </li>
      ))}
    </ul>
  );
}

function MatchScreen({ profile, onKeep, onView }) {
  return (
    <div className="match-screen" role="dialog" aria-label="It's a match">
      <img src={profile.photo} alt="" />
      <h1>It's a match!</h1>
      <p>You and {profile.name} liked each other.</p>
      <button className="primary" onClick={onView}>
        View matches
      </button>
      <button className="ghost light" onClick={onKeep}>
        Keep swiping
      </button>
    </div>
  );
}
