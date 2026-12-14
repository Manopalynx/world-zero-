import { SAVE_KEY, LEGACY_KEYS, fresh, valid, decodeSave } from "./state.js";
export function createSaveStore(storage, c) {
  let blocked = false,
    recoveryRaw = null;
  return {
    load(now = Date.now()) {
      try {
        if (!storage) throw Error();
        for (const key of [SAVE_KEY, ...LEGACY_KEYS]) {
          const raw = storage.getItem(key);
          if (raw === null) continue;
          const result = decodeSave(raw, c);
          if (!result.ok) {
            blocked = true;
            recoveryRaw = raw;
            return {
              state: fresh(c, now),
              blocked: true,
              message:
                result.error +
                " Your stored progress is preserved. Import a supported backup or explicitly start a new civilisation to resume saving.",
            };
          }
          return {
            state: result.state,
            blocked: false,
            message:
              result.migrated || key !== SAVE_KEY
                ? "Your saved empire has been migrated to the current version."
                : "",
          };
        }
        return { state: fresh(c, now), blocked: false, message: "" };
      } catch {
        blocked = true;
        return {
          blocked: true,
          state: fresh(c, now),
          unavailable: true,
          message:
            "Browser saving is unavailable. Export backups to keep your progress.",
        };
      }
    },
    save(state) {
      if (blocked) throw Error("Save recovery required");
      if (!valid(state, c)) throw Error("Invalid state");
      if (!storage) throw Error("Storage unavailable");
      storage.setItem(SAVE_KEY, JSON.stringify(state));
    },
    replace(state) {
      if (!valid(state, c)) throw Error("Invalid state");
      if (!storage) throw Error("Storage unavailable");
      storage.setItem(SAVE_KEY, JSON.stringify(state));
      blocked = false;
      recoveryRaw = null;
    },
    get recoveryData() {
      return recoveryRaw;
    },
    get blocked() {
      return blocked;
    },
  };
}
