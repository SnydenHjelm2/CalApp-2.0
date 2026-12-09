//Maybe just for dev purposes

import { PubSub } from "../../core/store/pubsub.js";
import { EVENTS } from "../../core/store/events.js";
import { apiRequest } from "../../services/api.js";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export class SearchList extends HTMLElement {
    constructor() {
        super();
        this.attachShadow({ mode: "open" });
        this.shadowRoot.innerHTML = `
            <link rel="stylesheet" href="./views/Search/style.css">
        `;

        this.unsubs = [];

        this.context = "events";
        this.main = document.createElement("div");
        this.main.id = "searchList";

        this.render();
    }

    render() {
        //Render HTML (via createElement)
        this.shadowRoot.appendChild(this.main);
    }

    sub() {
        //PubSub subscriptions go here, should be called in constructor
        this.unsubs.push(PubSub.subscribe(EVENTS.FILTER.SEARCH.CAL, () => {
            this.context = "calendars";
            this.unsubs.push(PubSub.subscribe(EVENTS.SEARCH.RESULT.CALENDARS, (data) => {
                
                console.log("RenderCards");
                console.log(data);
                //Create elements from the data
                this.renderCards(data);

            }))
        }));
        
        this.unsubs.push(PubSub.subscribe(EVENTS.FILTER.SEARCH.EVENT, () => {
            this.context = "events";
            this.unsubs.push(PubSub.subscribe(EVENTS.SEARCH.RESULT.EVENTS, (data) => {
                if (data.results == "Not found"){
                    console.log("NOT FOUND")
                    this.main.textContent = data.results;
                } else {
                    //Create elements from the data
                    this.renderCards(data);
                }
            }))
        }))
        this.unsubs.push(PubSub.subscribe(EVENTS.FILTER.SEARCH.USER, () => {
            this.context = "users";
            this.unsubs.push(PubSub.subscribe(EVENTS.SEARCH.RESULT.USERS, (data) => {
                if (data.results == "Not found"){
                    this.main.textContent = data.results;
                } else {
                    //Create elements from the data
                    this.renderCards(data);
                }
            }))
        }))

    }

    renderCards(data) {
        console.log("renderCards");
        for (let d of data) {
            console.log("in loop");
            let card = document.createElement("card-ce");
            

            if (this.context == "calendars") {
                card.setAttribute("type", "cal");
                card.setAttribute("calId", d.id);
                card.setAttribute("title", d.name)
            }

            if (this.context == "events") {
                card.setAttribute("type", "event");
                card.setAttribute("eventId", d.id);
                card.setAttribute("title", d.name)
                card.setAttribute("date", d.date);
                card.setAttribute("time", d.time);

            }


            this.main.appendChild(card);
        }
    }

    connectedCallback() {
        this.sub();
        
    }

    disconnectedCallback() {
        this.unsubs.forEach(unsub => unsub());
    }

    pubevent() {
        //Publish appropriate event
        PubSub.publish("event::name");
    }
}
customElements.define("search-list", SearchList);