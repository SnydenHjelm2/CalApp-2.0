import { PubSub } from "../../core/store/pubsub.js";
import { store } from "../../core/store/store.js";
import { EVENTS } from "../../core/store/events.js";

export class EventList extends HTMLElement {
    constructor() {
        super();
        this.attachShadow({ mode: "open" });

        // Samma startvärde som i homeView
        this.activeFilter = EVENTS.FILTER.HOME.UPCOMING;
        this.unsubscribers = [];
    }

    connectedCallback() {
        this.sub();
        this.render();
    }

    sub() {
        PubSub.subscribe(EVENTS.EVENT_LIST.HOME.FILTER, (data) => {
            if (!data || data.filter == null) {
                return;
            }

            this.activeFilter = data.filter;
            this.render();
        })
    }

    getFilteredEvents() {
        const state = store.getState();
        const events = state.events || [];
        const currentDate = new Date();

        if (this.activeFilter === EVENTS.FILTER.HOME.INVITED) {
            return events.filter((ev) => !ev.isAdmin && !this.isCalPublic(ev.calId));
        }

        else if (this.activeFilter === EVENTS.FILTER.HOME.HOSTING) {
            return events.filter((ev) => ev.isAdmin);
        }

        else if (this.activeFilter === EVENTS.FILTER.HOME.UPCOMING) {
            return events.filter((ev) => ev.date > currentDate); //Hypotetiskt, osäker på hur vi skriver datum. Fixar senare.
        }

        return events || [];
    }

    isCalPublic(calId) {
        let cals = store.getState().calendars;

        for (let cal of cals) {
            if (cal.id === calId) {
                return cal.isPublic === 1;
            }
        }
    }

    getMonth(monthNumber) {
        let months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
        return months[parseInt(monthNumber) - 1];
    }

    render() {
        const filteredEvents = this.getFilteredEvents();
        this.shadowRoot.innerHTML = "";

        if (filteredEvents.length === 0) {
            this.shadowRoot.innerHTML = "No events found.";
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
    }

    disconnectedCallback() {

    }
}

customElements.define("event-list", EventList);
