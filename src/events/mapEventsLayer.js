import {DivIcon, Marker } from "leaflet";
import { escapeHtml } from "../utils/dom";

export class MapEventsLayer {
    #map;
    #markerById = new Map();
    #draftMarker = null;

    constructor(map){
        this.#map = map;
    }


    setDraft(coords){
        if(this.#draftMarker) this.#draftMarker.remove();
        this.#draftMarker = new Marker ([coords.lat, coords.lng],{
            icon: new DivIcon({
                className: "",
                html: `<div class="w-4 h-4 rounded-full bg-[#38bdf8] shadow-md border border-[#0f172ae6]"></div>`,
                iconSize: [16,16],
                iconAnchor: [8,8]
            })
        }).addTo(this.#map);
    }

    clearDraft(){
        if(!this.#draftMarker) return;
        this.#draftMarker.remove();
        this.#draftMarker = null;
    }

    renderAll(events){
        this.#markerById.forEach((m) => m.remove());
        this.#markerById.clear();
        events.forEach((e)=>this.upsert(e));
    }

    upsert(evt){
        const existing = this.#markerById.get(evt.id);
        if(existing){
            existing.setLatLng([evt.lat, evt.lng]);
            return;
        }

        const popupHtml = `
        <div class="min-w-45 bg-white">
            <div class="mb-2 text-blue-900 font-semibold">${escapeHtml(evt.title)}</div>
            <div class="mb-2 text-blue-400 font-light">${escapeHtml(evt.startDate)} → ${escapeHtml(evt.endDate)}</div>
        </div>
        `;

        const marker = new Marker ([evt.lat, evt.lng]).addTo(this.#map);
        marker.bindPopup(popupHtml, {closeButton: true});

        this.#markerById.set(evt.id, marker);
    }

    focus(evt){
        this.#map.flyTo([evt.lat, evt.lng], Math.max(this.#map.getZoom(), 13));
        const marker = this.#markerById.get(evt.id);
        marker?.openPopup;

    }
} 