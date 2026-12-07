import "../cardEC/cardCE.js";
import "../text-button/textButton.js";
import "../noResultsFound/noResultsFound.js";
import { PubSub } from "../../core/store/pubsub.js";
import { store } from "../../core/store/store.js";
import { EVENTS } from "../../core/store/events.js";

export class EventList extends HTMLElement {
    constructor() {
        super();
        this.attachShadow({ mode: "open" });

        // Sätter startvärde på filter menyn
        this.activeFilter = EVENTS.FILTER.HOME.UPCOMING;
        this.searchResults = null;
        //Sätter showAll till false eftersom att endast 5 events ska visas i listan till en början
        this.showAll = false;
    }

    connectedCallback() {
        // Börja lyssna på filterhändelser
        this.sub();
        //Rendera innehållet
        this.render();
    }

    sub() {
        //Hämta vilken filterknapp som är aktiv
        const filterEvents = [
            EVENTS.FILTER.HOME.UPCOMING,
            EVENTS.FILTER.HOME.INVITED,
            EVENTS.FILTER.HOME.HOSTING
        ];

        filterEvents.forEach((filterEvent) => {
            PubSub.subscribe(filterEvent, () => {
                this.activeFilter = filterEvent;
                this.render();
            });
        });

        // Rendera om när storen ändras
        store.subscribe("events", () => this.render());

        // Cals påverkar INVITED filtret
        store.subscribe("calendars", () => this.render());

        // Sökresultat från searchbar
        PubSub.subscribe(EVENTS.SEARCH.RESULT.EVENTS, (results) => {
            this.searchResults = Array.isArray(results) ? results : null;
            this.render();
        });
    }

    getEventDate(ev) {
        return new Date(`${ev.date}T${ev.time}`);
    }

    getFilteredEvents() {
        const state = store.getState();
        const events = state.events || [];
        let result;

        //Om användare inte är admin och kalendern är public, visa invited
        if (this.activeFilter === EVENTS.FILTER.HOME.INVITED) {
            result = events.filter((ev) => !ev.isAdmin && !this.isCalPublic(ev.calId));
        }

        //Om användare är admin, visa hosting
        else if (this.activeFilter === EVENTS.FILTER.HOME.HOSTING) {
            result = events.filter((ev) => ev.isAdmin);
        }

        //Om eventets datum och tid är senare än tillfället, visa upcoming
        else if (this.activeFilter === EVENTS.FILTER.HOME.UPCOMING) {
            const currentTime = new Date();
            result = events.filter((ev) => this.getEventDate(ev) > currentTime);
        } else {
            result = events;
        }

        if (this.searchResults) {
            const kept = [];

            for (const ev of result) {
                let foundInSearch = false;

                for (const r of this.searchResults) {
                    if (r.id === ev.id) {
                        foundInSearch = true;
                    }
                }

                if (foundInSearch) {
                    kept.push(ev);
                }
            }

            result = kept;
        }

        // Sorterar efter närmsta event
        return result.sort((a, b) => this.getEventDate(a) - this.getEventDate(b));
    }

    isCalPublic(calId) {
        let cals = store.getState().calendars || [];

        for (let cal of cals) {
            if (cal.id === calId) {
                return cal.isPublic === 1;
            }
        }

        return false;
    }

    getMonth(monthNumber) {
        let months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
        return months[Number(monthNumber) - 1];
    }

    /* Orginal render
    render() {
        const filteredEvents = this.getFilteredEvents();
        this.shadowRoot.innerHTML = "";

        if (filteredEvents.length === 0) {
            const message = document.createElement("p");
            message.textContent = "No events found.";
            this.shadowRoot.appendChild(message);
            return;
        }

        for (let event of filteredEvents) {
            let eventCard = document.createElement("card-ce");
            eventCard.setAttribute("type", "event");
            eventCard.setAttribute("id", "e" + event.id);
            eventCard.setAttribute("day", event.date.split("-")[2]);
            eventCard.setAttribute("month", this.getMonth(event.date.split("-")[1]));
            eventCard.setAttribute("title", event.name);
            eventCard.setAttribute("time", event.time);
            eventCard.setAttribute("group", event.calId);

            this.shadowRoot.appendChild(eventCard);
        }
    } */

    //Affes försök på att hantera visa mer och visa mindre
    render() {
        const filteredEvents = this.getFilteredEvents();
        this.shadowRoot.innerHTML = "";

        if (filteredEvents.length === 0) {
            let noResultsFound = document.createElement("no-results-found");
            noResultsFound.setAttribute("view", "HOME");
            noResultsFound.setAttribute("active-filter", activeFilter);
            this.shadowRoot.appendChild(noResultsFound);
            return;
        }

        //Maxantalet events som ska visas i listan by default
        const limit = 5;
        //Samlar alla eventIds i en array för att senare kontrollera att det inte skapas dubletter
        const addedIds = [];
        //Ifall det finns fler events än vad som visas
        let hasMoreEvents = false;

        for (let event of filteredEvents) {
            //Kontrollerar så att inga dubletter skapas
            if (addedIds.includes(event.id)) {
                continue;
            }
            //Om showAll är false (som det är av default) och det finns fler events än limit, ändras hasMoreEvents till true och loopen avbryts
            if (!this.showAll && addedIds.length >= limit) {
                hasMoreEvents = true;
                break;
            }

            let eventCard = document.createElement("card-ce");
            eventCard.setAttribute("type", "event");
            eventCard.setAttribute("id", "e" + event.id);
            eventCard.setAttribute("day", event.date.split("-")[2]);
            eventCard.setAttribute("month", this.getMonth(event.date.split("-")[1]));
            eventCard.setAttribute("title", event.name);
            eventCard.setAttribute("time", event.time);
            eventCard.setAttribute("group", event.calId);

            this.shadowRoot.appendChild(eventCard);
            //Lägger till eventId i addedIds
            addedIds.push(event.id);
        }

        //Skapar en visa mer knapp om det finns fler events som inte visas
        if (hasMoreEvents) {
            const showMoreBtn = document.createElement("text-button");
            if (!this.showAll) {
                showMoreBtn.textContent = "Show more";
            }
            else {
                showMoreBtn.textContent = "Show less";
            }

            showMoreBtn.addEventListener("click", () => {
                if (!this.showAll) {
                    this.showAll = true;
                    this.render();
                }
                else {
                    this.showAll = false;
                    this.render();
                }

            });
            this.shadowRoot.appendChild(showMoreBtn);
        }
    }

    disconnectedCallback() {

    }
}

customElements.define("event-list", EventList);
