//Maybe just for dev purposes

import { PubSub } from "../../core/store/pubsub.js";
import { EVENTS } from "../../core/store/events.js";
import { apiRequest } from "../../services/api.js";
import { store } from "../../core/store/store.js";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export class SearchList extends HTMLElement {
    constructor() {
        super();
        this.attachShadow({ mode: "open" });
        this.shadowRoot.innerHTML = `
            <link rel="stylesheet" href="/views/Search/style.css">
        `;
        this.list = document.createElement("div");
        this.list.id = "searchList";
        this.shadowRoot.appendChild(this.list);

        this.unsubs = [];
    }

    sub() {

        const setContext = (ctx) => () => {
            this.context = ctx;
            this.list.replaceChildren();
        }

        //PubSub subscriptions go here, should be called in constructor
        this.unsubs.push(
            PubSub.subscribe(EVENTS.VIEW.SEARCH, setContext("events")),
            PubSub.subscribe(EVENTS.FILTER.SEARCH.EVENT, setContext("events")),
            PubSub.subscribe(EVENTS.FILTER.SEARCH.CAL, setContext("calendars")),
            PubSub.subscribe(EVENTS.FILTER.SEARCH.USER, setContext("user")),


            PubSub.subscribe(EVENTS.SEARCH.RESULT.EVENTS, (data) => { this.renderCards(data) }),
            PubSub.subscribe(EVENTS.SEARCH.RESULT.CALENDARS, (data) => { this.renderCards(data) }),
            PubSub.subscribe(EVENTS.SEARCH.RESULT.USERS, (data) => { this.renderCards(data) }),

            PubSub.subscribe(EVENTS.API.REQUEST.SENT, (req) => {
                if (req.action == "Search action in: SEARCH"){
                    this.loadingScreen();
                }
            }),
            PubSub.subscribe(EVENTS.API.RESPONSE.RECEIVED.FAILED, (data) => {this.errorMsg(data)}),

        );

    }

    async renderCards(data) {
        this.list.replaceChildren();
        if (this.context == "calendars") {
            for (let d of data) {
                
                let creatorId = await this.getCreatorId(d.id);
                console.log(creatorId);
                let creatorName = creatorId ? await this.getCreatorName(creatorId) : "unknown";

                let card = document.createElement("card-ce");
                card.setAttribute("type", "cal");
                card.setAttribute("calId", d.id);
                card.setAttribute("title", d.name);
                card.setAttribute("creator", creatorName);
                this.list.appendChild(card);
            }
        }

        if (this.context == "events") {
            if (data.results){
                this.list.innerHTML = "<p>Not Found</p>"
            } else {
                for (let d of data) {

                    let calName = await this.getCalendarName(d.calId)
                    let card = document.createElement("card-ce");
                    card.setAttribute("type", "event");
                    card.setAttribute("eventId", d.id);
                    card.setAttribute("calId", d.calId);
                    card.setAttribute("group", calName);
                    card.setAttribute("title", d.name)
                    card.setAttribute("date", d.date);
                    card.setAttribute("time", d.time);
                    this.list.appendChild(card);
                }
            }

        }

        if (this.context =="user") {
            //Skapa användarkort.
        }

    }

    async getCalendarName(calId){
        const calendarInState = store.getState().calendars.find(x => x.id == calId);
        if (calendarInState) return calendarInState.name;

        const res = await apiRequest(`Search: find calendar name${calId}`, `calendars?id=${calId}`)
                
        return res?.body?.name;
    }

    async getCreatorId(calId) {
        const isCreatorInState = store.getState().users_calendars.find(x => x.calId == calId && x.isCreator == 1);
        if (isCreatorInState) {
            console.log(isCreatorInState);
            return isCreatorInState.userId;
        }
        const res = await apiRequest(`Search: find creator: ${calId}`, `users_calendars?calId=${calId}`);
        let creId = res?.body?.find(x => x.isCreator == 1)?.userId;
        console.log(res);
        return creId;
}

    async getCreatorName(creatorId){
        const creatorInState = store.getState().users.find(x => x.id == creatorId);
        if (creatorInState) return creatorInState.name;
        
        const res = await apiRequest(`Search: find creator name: ${creatorId}`, `users?id=${creatorId}`)
        console.log(res.body);
        return res.body.name;
    }

    

    errorMsg(data) {
        console.log(data);
    }
    loadingScreen(){
        let loading = document.createElement("h2");
        loading.textContent = "Searching...";
        this.list.replaceChildren(loading);
    }

    connectedCallback() {
        this.sub();
        
    }

    disconnectedCallback() {
        this.unsubs.forEach(unsub => unsub());
    }

}
customElements.define("search-list", SearchList);