import { escapeHtml } from "../utils/dom.js";

export class EventsListView {
    #root;
    #onSelect;

    constructor(rootEl, {onSelect}){
        this.#root = rootEl;
        this.#onSelect = onSelect;
    }

    render(events){
        if(!events.length){
            this.#root.innerHTML = `
            <div class="rounded-xl bg-white/5 px-3 py-2 text-xs text-slate-300 ring-1 ring-white/10">Aucun événement pour le moment</div>
            `;
            return;
        }

        this.#root.innerHTML = events
        .slice(0.50)
        .map((e)=> `
            <button
            type="button"
            data-event-id="${escapeHtml(e.id)}"
            class="group w-full text-left rounded-xl bg-white/5 px-3 py-2 ring-1 ring-white/10 hover:bg-white/10 focus:outline-none focus:ring-2 focus:ring-sky-500/60"
          >
            <div class="flex items-start justify-between gap-3">
              <div class="min-w-0">
                <div class="truncate text-sm font-semibold text-slate-100">${escapeHtml(e.title)}</div>
                <div class="text-xs text-slate-300 tabular-nums">${escapeHtml(e.startDate)} → ${escapeHtml(e.endDate)}</div>
                <div class="text-[11px] text-slate-400 tabular-nums">lng ${e.lng.toFixed(5)} · lat ${e.lat.toFixed(5)}</div>
              </div>
              <div class="mt-0.5 shrink-0 rounded-lg bg-sky-500/10 px-2 py-1 text-[11px] text-sky-200 ring-1 ring-sky-400/20">
                Voir
              </div>
            </div>
          </button>
        `)
        .join("");

        this.#root.querySelectorAll("[data-event-id]").forEach((btn)=>{
            btn.addEventListener("click", ()=> {
                const id = btn.getAttribute("data-event-id")
                const evt = events.find((x) => x.id === id);
                if(!evt) return;
                this.#onSelect(evt);
            });
        });
    }
}