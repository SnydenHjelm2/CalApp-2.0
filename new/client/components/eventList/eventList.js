import { PubSub } from "../../core/store/pubsub.js";
import { store } from "../../core/store/store.js";
import { EVENTS } from "../../core/store/events.js";

export class EventList extends HTMLElement {
    constructor() {
        super();
        this.attachShadow({ mode: "open" });

        this.cssPathMain = "assets/vars.css";
        this.cssPathComponent = "/components/eventList/eventList.css";

        // Sätter startvärde på filter menyn
        this.activeFilter = EVENTS.FILTER.HOME.UPCOMING;
        this.searchResults = null;

        //Maxantalet events som ska visas i listan by default
        this.limit = 5;
        //Maxantalet på hur många fler events som ska visas när man trycker show more
        this.onShowMore = 5;

        this.unsubs = [];
    }

    //TODO fixa så att visa mer är centrerad och att invited bara visar dem man är invited till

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
            const unsubFilter = PubSub.subscribe(filterEvent, () => {
                this.activeFilter = filterEvent;
                this.limit = 5;
                this.render();
            });
            this.unsubs.push(unsubFilter);
        });

        // Rendera om när storen ändras
        const unsubEvents = store.subscribe("events", () => this.render());
        this.unsubs.push(unsubEvents);

        // Cals påverkar INVITED filtret
        const unsubCals = store.subscribe("calendars", () => this.render());
        this.unsubs.push(unsubCals);

        // Sökresultat från searchbar
        const unsubSearch = PubSub.subscribe(EVENTS.SEARCH.RESULT.EVENTS, (results) => {
            this.searchResults = Array.isArray(results) ? results : null;
            this.render();
        });
        this.unsubs.push(unsubSearch);
    }

    getEventDate(ev) {
        return new Date(`${ev.date}T${ev.time}`);
    }

    getFilteredEvents() {
        const state = store.getState();
        const events = state.events || [];
        const userEvents = state.user_events //TODO invited ska vara dom man inte har svarat på !!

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

    getCalName(calId) {
        let cals = store.getState().calendars || [];

        for (let cal of cals) {
            if (cal.id === calId) {
                return cal.name;
            }
        }

        return false;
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

    render() {
        const filteredEvents = this.getFilteredEvents();
        this.shadowRoot.innerHTML = `
            <link rel = "stylesheet" href = ${this.cssPathMain}>
            <link rel="stylesheet" href=${this.cssPathComponent}></link>
        `;

        if (filteredEvents.length === 0) {
            let noResultsFound = document.createElement("no-results-found");
            noResultsFound.setAttribute("view", "HOME");
            noResultsFound.setAttribute("activeFilter", this.activeFilter);
            this.shadowRoot.appendChild(noResultsFound);
            return;
        }

        //Samlar alla eventIds i en array för att senare kontrollera att det inte skapas dubletter
        const addedIds = [];
        //Ifall det finns fler events än vad som visas
        let hasMoreEvents = filteredEvents.length > this.limit;

        for (let event of filteredEvents) {
            //Kontrollerar så att inga dubletter skapas
            if (addedIds.includes(event.id)) {
                continue;
            }

            if (addedIds.length >= this.limit) break; //avbryter när limit är nått

            let eventCard = document.createElement("card-ce");

            eventCard.setAttribute("type", "event");
            eventCard.setAttribute("eventId", event.id);
            eventCard.setAttribute("date", event.date);
            eventCard.setAttribute("title", event.name);
            eventCard.setAttribute("time", event.time);
            eventCard.setAttribute("calId", event.calId);
            eventCard.setAttribute("group", this.getCalName(event.calId));

            this.shadowRoot.appendChild(eventCard);
            //Lägger till eventId i addedIds
            addedIds.push(event.id);

        }

        //Visa show more om det finns fler events
        if (hasMoreEvents) {
            const showMoreBtn = document.createElement("text-button");

            showMoreBtn.textContent = "Show more";

            showMoreBtn.addEventListener("click", () => {
                this.limit = this.limit + this.onShowMore;
                this.render();
            });

            this.shadowRoot.appendChild(showMoreBtn);
        }
    }

    disconnectedCallback() {
        this.unsubs.forEach(unsub => unsub());
        this.unsubs = [];
    }
}

customElements.define("event-list", EventList);
