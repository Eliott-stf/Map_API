import { Icon, Map as LeafletMap, Popup, TileLayer } from "leaflet";
import { DEFAULT_VIEW, TILE_LAYER } from "../config/leaflet.js";
import "leaflet/dist/leaflet.css";
import markerIcon2xUrl from "leaflet/dist/images/marker-icon-2x.png"
import markerShadowUrl from "leaflet/dist/images/marker-icon-2x.png"
import markerIconUrl from "leaflet/dist/images/marker-icon-2x.png"
import { MapEventsLayer } from "../events/mapEventsLayer.js";
import { clearEvents, loadEvents, saveEvents } from "../events/eventsStore.js";
import { EventsListView } from "../events/eventListView.js";
import { eventModalView } from "../events/eventModalView.js";

export class App {

  #root;
  #elDivMap = null;
  #map = null;
  #draftCoords = null;
  #events = [];
  #eventsLayer = null;
  #eventListView = null;
  #eventModalView = null;



  constructor(rootEl) {
    if (!rootEl) throw new Error("Root élément div#app introuvable")
    this.#root = rootEl;
  }

  start() {
    this.#loadDom();
    this.#events = loadEvents();
    this.#initMap();
  }

  /**
   * méthode pr init la map
   */
  #initMap() {
    //fix icon
    Icon.Default.mergeOptions({
      iconRetinaUrl: markerIcon2xUrl,
      iconUrl: markerIconUrl,
      shadowUrl: markerShadowUrl
    })

    this.#map = new LeafletMap(this.#elDivMap).setView(DEFAULT_VIEW.center, DEFAULT_VIEW.zoom);

    new TileLayer(TILE_LAYER.url, TILE_LAYER.option).addTo(this.#map);

    const popup = new Popup();
    this.#map.on("click", (evt) => this.#handleClickMap(evt, popup));

    this.#eventsLayer = new MapEventsLayer(this.#map);
    this.#eventsLayer.renderAll(this.#events);
  }

  #loadDom() {
    this.#root.innerHTML = `
      <div class="min-h-screen bg-slate-950 text-slate-100">
        <header class="sticky top-0 z-10 border-b border-white/10 bg-slate-950/80 backdrop-blur">
          <div class="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
            <div class="flex items-center gap-3">
              <div class="h-9 w-9 rounded-xl bg-sky-500/20 ring-1 ring-sky-400/30"></div>
              <div>
                <div class="text-sm font-semibold leading-tight">Mapbox + Vite + Tailwind v4</div>
                <div class="text-xs text-slate-400 leading-tight">Clique sur la carte pour ajouter un événement</div>
              </div>
            </div>
            <div id="coords" class="text-xs tabular-nums text-slate-300">
              lng: — &nbsp; lat: —
            </div>
          </div>
        </header>

        <main class="mx-auto max-w-6xl px-4 py-4">
          <div class="grid gap-4 lg:grid-cols-[1fr_360px]">
            <div class="relative overflow-hidden rounded-2xl ring-1 ring-white/10 shadow-2xl shadow-black/40">
              <div id="map" class="h-[75vh] min-h-[520px] bg-[#6D776D]"></div>
            </div>

            <aside class="rounded-2xl ring-1 ring-white/10 bg-white/5 p-4">
              <div class="flex items-center justify-between">
                <div class="text-sm font-semibold">Événements</div>
                <button id="clearEventsBtn" type="button" class="text-xs text-slate-300 hover:text-white focus:outline-none focus:ring-2 focus:ring-sky-500/60 rounded-md px-2 py-1">
                  Tout effacer
                </button>
              </div>
              <div class="mt-2 text-xs text-slate-400">
                Clique sur la carte pour ajouter un événement.
              </div>
              <div id="eventsList" class="mt-4 space-y-2"></div>
            </aside>
          </div>
        </main>

        <!-- Modal / drawer -->
        <div id="eventModal" class="fixed inset-0 z-20 hidden" aria-hidden="true">
          <div data-close-modal class="absolute inset-0 bg-black/60"></div>
          <div class="absolute inset-x-0 bottom-0 mx-auto w-full max-w-2xl rounded-t-2xl border border-white/10 bg-slate-950 p-0 shadow-2xl lg:inset-y-0 lg:right-0 lg:left-auto lg:bottom-auto lg:top-0 lg:h-full lg:max-w-md lg:rounded-none lg:border-l">
            <div class="border-b border-white/10 p-4">
              <div class="flex items-start justify-between gap-4">
                <div>
                  <div class="text-sm font-semibold">Nouvel événement</div>
                  <div id="eventModalSub" class="mt-0.5 text-xs text-slate-400">—</div>
                </div>
                <button data-close-modal type="button" class="rounded-lg px-2 py-1 text-sm text-slate-300 hover:text-white focus:outline-none focus:ring-2 focus:ring-sky-500/60">
                  ✕
                </button>
              </div>
            </div>

            <div class="p-4">
              <form id="eventForm" class="space-y-4">
                <label class="block">
                  <div class="text-xs font-medium text-slate-200">Titre</div>
                  <input
                    name="title"
                    required
                    minlength="2"
                    maxlength="80"
                    class="mt-1 w-full rounded-xl bg-white/5 px-3 py-2.5 text-sm text-white ring-1 ring-white/10 outline-none placeholder:text-slate-500 focus:ring-2 focus:ring-sky-500/60"
                    placeholder="Ex: Concert, randonnée, meeting…"
                    autocomplete="off"
                  />
                </label>

                <div class="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <label class="block">
                    <div class="text-xs font-medium text-slate-200">Début</div>
                    <input
                      name="startDate"
                      type="date"
                      required
                      class="mt-1 w-full rounded-xl bg-white/5 px-3 py-2.5 text-sm text-white ring-1 ring-white/10 outline-none focus:ring-2 focus:ring-sky-500/60"
                    />
                  </label>
                  <label class="block">
                    <div class="text-xs font-medium text-slate-200">Fin</div>
                    <input
                      name="endDate"
                      type="date"
                      required
                      class="mt-1 w-full rounded-xl bg-white/5 px-3 py-2.5 text-sm text-white ring-1 ring-white/10 outline-none focus:ring-2 focus:ring-sky-500/60"
                    />
                  </label>
                </div>

                <div id="eventFormError" class="hidden rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-200"></div>

                <div class="flex flex-col-reverse gap-2 pt-1 sm:flex-row sm:justify-end">
                  <button data-close-modal type="button" class="rounded-xl bg-white/0 px-3 py-2.5 text-sm text-slate-300 ring-1 ring-white/10 hover:bg-white/5 hover:text-white focus:outline-none focus:ring-2 focus:ring-sky-500/60">
                    Annuler
                  </button>
                  <button type="submit" class="rounded-xl bg-sky-500 px-4 py-2.5 text-sm font-semibold text-slate-950 hover:bg-sky-400 focus:outline-none focus:ring-2 focus:ring-sky-500/60">
                    Enregistrer
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    `;

    this.#elDivMap = this.#root.querySelector("#map");

    const listRoot = this.#root.querySelector("#eventsList");
    const modal = this.#root.querySelector("#eventModal");
    if(!listRoot || !modal) throw new Error("UI racine introuvable");

    this.#eventListView = new EventsListView(listRoot, {onSelect: (evt)=> this.#eventsLayer?.focus(evt)});
    this.#eventModalView = new eventModalView(modal, {onCancel: (evt) => {this.#eventModalView?.close()
    this.#draftCoords = null;
    this.#eventsLayer?.clearDraft();
    },
    onSubmit: (values)=> this.#submitEvent(values)
    })

    this.#eventListView.render(this.#events);

    const clearBtn = this.#root.querySelector("clearEventBtn");
    clearBtn?.addEventListener("click", () => this.#clearAllEvents());
  }

  #submitEvent(values){
    if(!this.#draftCoords){
      this.#eventModalView?.setError("Clique d'abord sur la carte pour choisir un point")
    }

    const {title, startDate, endDate} = values;
    if(title.length < 2){
      this.#eventModalView?.setError("Le titre doit faire au moins 2 caractères");
      return;
    }

    if(!startDate || !endDate){
      this.#eventModalView?.setError("Renseignez une date de début et de fin");
      return;
    }

    if(!endDate < startDate){
      this.#eventModalView?.setError("La date de fin doit etre supérieur ou égale a la date de début");
      return;
    }

    const evt = {
      id: crypto.randomUUID(),
      title,
      startDate,
      endDate,
      lng: this.#draftCoords.lng,
      lat: this.#draftCoords.lat,
      createdAt: new Date().toISOString()
    }

    this.#events = [evt, ...this.#events]
    saveEvents(this.#events);
    this.#eventsLayer?.upsert(evt);
    this.#eventListView?.render(this.#events);
    this.#eventModalView?.close({reset: true});
    this.#eventsLayer?.clearDraft();
    this.#draftCoords = null;


  }

  #clearAllEvents(){
    if(!confirm("Supprimer tous les événements (localStorage) ?")) return;
    this.#events = [];
    clearEvents();
    this.#eventListView?.render(this.#events);
    this.#eventsLayer?.renderAll(this.#events);
    this.#eventModalView?.close({reset:true});
    this.#eventsLayer?.clearDraft();
    this.#draftCoords = null;
  }

  #handleClickMap(evt, popup){
      const {lat, lng} = evt.latlng
      const coordsEl = this.#root.querySelector("#coords")
      if(coordsEl) coordsEl.textContent = `lng: ${lng.toFixed(5)} lat: ${lat.toFixed(5)}`
 
      popup
      .setLatLng(evt.latlng)
      .setContent(`Les coordonnées sont: ${lat.toFixed(5)}, ${lng.toFixed(5)}`)
      .openOn(this.#map)
 
      this.#draftCoords = {lng, lat}
      this.#eventsLayer?.setDraft(this.#draftCoords)
      this.#eventModalView?.open(this.#draftCoords)
    }

}