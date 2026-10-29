"use client";
import type { RefObject } from "react";
import { ProfileAvatar } from "./profile/avatar";
import type { WatchlistSummary, WatchlistMember } from "./watchlist-types";
export function WatchlistManager({managerDialog, watchlists, watchlistId, listAction, members, currentWatchlist, newListName, renameListName, setNewListName, setRenameListName, selectList, copyInvitation, createList, renameList, endMembership}: {
managerDialog: RefObject<HTMLDialogElement | null>;
watchlists: WatchlistSummary[];
watchlistId: string;
listAction: string | null;
members: WatchlistMember[];
currentWatchlist: WatchlistSummary | undefined;
newListName: string;
renameListName: string;
setNewListName: (value: string) => void;
setRenameListName: (value: string) => void;
selectList: (id: string) => Promise<void>;
copyInvitation: () => Promise<void>;
createList: (name: string) => Promise<void>;
renameList: (name: string) => Promise<void>;
endMembership: () => Promise<void>;
}) { return (
      <dialog
        className="watchlist-manager-dialog"
        ref={managerDialog}
        aria-labelledby="watchlist-manager-title"
        onKeyDown={(event) => {
          if (event.key === "Escape") managerDialog.current?.close();
        }}
      >
        <button className="dialog-close" type="button" onClick={() => managerDialog.current?.close()} aria-label="Close Watchlist manager">×</button>
        <div className="manager-content">
          <header className="details-heading">
            <p>Watchlists</p>
            <h2 id="watchlist-manager-title">Manage Watchlists</h2>
            <p className="tagline">Choose a list, invite a friend, or start a new one.</p>
          </header>

          <section className="manager-section" aria-labelledby="your-watchlists-title">
            <div className="manager-section-heading">
              <div>
                <h3 id="your-watchlists-title">Your Watchlists</h3>
                <p>Switch between the lists you belong to.</p>
              </div>
            </div>
            <div className="manager-list">
              {watchlists.map((item) => (
                <div className={`manager-list-item${item.id === watchlistId ? " is-current" : ""}`} key={item.id}>
                  <div>
                    <strong>{item.name}</strong>
                    {item.id === watchlistId ? <span className="manager-current-label">Current</span> : null}
                    <span className="manager-role-label">{item.role === "owner" ? "Owner" : "Member"}</span>
                  </div>
                  {item.id !== watchlistId ? (
                    <button type="button" onClick={() => void selectList(item.id)} disabled={listAction !== null}>Use list</button>
                  ) : null}
                </div>
              ))}
            </div>
          </section>

          <section className="manager-section" aria-labelledby="watchlist-members-title">
            <div className="manager-section-heading">
              <div>
                <h3 id="watchlist-members-title">Members</h3>
                <p>People who share this Watchlist.</p>
              </div>
              <button type="button" onClick={() => void copyInvitation()} disabled={listAction !== null}>
                {listAction === "invite" ? "Copying…" : "Copy invite link"}
              </button>
            </div>
            <ul className="manager-members" aria-label="Watchlist members">
              {members.map((member) => (
                <li className="manager-member" key={member.profile.userId}>
                  <ProfileAvatar displayName={member.profile.displayName} small />
                  <span>{member.profile.displayName}</span>
                  {member.role === "owner" ? <span className="manager-member-role">Owner</span> : null}
                </li>
              ))}
            </ul>
          </section>

          <details className="manager-section manager-settings manager-create-section">
            <summary>Create a new Watchlist</summary>
            <div className="manager-section-heading">
              <div>
                <p>Start a separate list for another group or mood.</p>
              </div>
            </div>
            <form
              className="manager-create-form"
              onSubmit={(event) => {
                event.preventDefault();
                void createList(newListName);
              }}
            >
              <label htmlFor="new-watchlist-name">Watchlist name</label>
              <div className="manager-create-row">
                <input
                  id="new-watchlist-name"
                  value={newListName}
                  onChange={(event) => setNewListName(event.target.value)}
                  maxLength={80}
                  placeholder="For example: Weekend picks"
                  required
                />
                <button type="submit" disabled={listAction !== null || !newListName.trim()}>
                  {listAction === "create" ? "Creating…" : "Create list"}
                </button>
              </div>
            </form>
          </details>
          <details className="manager-section manager-settings" key={watchlistId}>
            <summary>Watchlist settings</summary>
            <div className="manager-section-heading">
              <div>
                <p>{currentWatchlist?.role === "owner" ? "Rename this Watchlist or remove it permanently." : "Only the Owner can rename or delete this Watchlist."}</p>
              </div>
            </div>
            {currentWatchlist?.role === "owner" ? (
              <form
                className="manager-create-form"
                onSubmit={(event) => {
                  event.preventDefault();
                  void renameList(renameListName);
                }}
              >
                <label htmlFor="rename-watchlist-name">Watchlist name</label>
                <div className="manager-create-row">
                  <input
                    id="rename-watchlist-name"
                    value={renameListName}
                    onChange={(event) => setRenameListName(event.target.value)}
                    maxLength={80}
                    required
                  />
                  <button type="submit" disabled={listAction !== null || !renameListName.trim() || renameListName.trim() === currentWatchlist.name}>
                    {listAction === "rename" ? "Saving…" : "Save name"}
                  </button>
                </div>
              </form>
            ) : null}
            <div className="manager-danger-zone">
              <div>
                <strong>{currentWatchlist?.role === "owner" ? "Delete Watchlist" : "Leave Watchlist"}</strong>
                <p>{currentWatchlist?.role === "owner" ? "This also deletes its films, history, invitations, and reviews." : "You can rejoin later with a new invitation."}</p>
              </div>
              <button type="button" onClick={() => void endMembership()} disabled={listAction !== null}>
                {listAction === "lifecycle" ? "Working…" : currentWatchlist?.role === "owner" ? "Delete" : "Leave"}
              </button>
            </div>
          </details>

        </div>
      </dialog>
); }
