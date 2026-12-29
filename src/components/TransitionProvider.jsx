import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

const TransitionContext = createContext(null);

function resetScrollTop() {
  window.scrollTo(0, 0);
  document.documentElement.scrollTop = 0;
  document.body.scrollTop = 0;
}

export function TransitionProvider({ children }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [phase, setPhase] = useState("idle"); // "idle" | "leaving" | "entering"
  const leaveTimerRef = useRef(null);
  const idleTimerRef = useRef(null);
  const isTransitioningRef = useRef(false);

  const clearAllTimers = useCallback(() => {
    clearTimeout(leaveTimerRef.current);
    clearTimeout(idleTimerRef.current);
  }, []);

  useEffect(() => {
    if ("scrollRestoration" in window.history) {
      window.history.scrollRestoration = "manual";
    }
    return () => {
      clearAllTimers();
    };
  }, [clearAllTimers]);

  const navigateWithTransition = useCallback(
    (to) => {
      const current = `${location.pathname}${location.search}${location.hash}`;
      if (!to || to === current || isTransitioningRef.current) return;
      isTransitioningRef.current = true;
      clearAllTimers();
      setPhase("leaving");

      leaveTimerRef.current = setTimeout(() => {
        resetScrollTop();
        navigate(to);
      }, 180);
    },
    [location.pathname, location.search, location.hash, navigate, clearAllTimers]
  );

  useEffect(() => {
    resetScrollTop();
    const rafId = requestAnimationFrame(() => resetScrollTop());

    if (!isTransitioningRef.current) {
      return () => cancelAnimationFrame(rafId);
    }

    clearTimeout(idleTimerRef.current);
    setPhase("entering");

    idleTimerRef.current = setTimeout(() => {
      setPhase("idle");
      isTransitioningRef.current = false;
    }, 420);

    return () => {
      cancelAnimationFrame(rafId);
      clearTimeout(idleTimerRef.current);
    };
  }, [location.pathname, location.search, location.hash]);

  return (
    <TransitionContext.Provider value={{ phase, navigateWithTransition }}>
      {children}
    </TransitionContext.Provider>
  );
}

export function usePageTransition() {
  return useContext(TransitionContext);
}