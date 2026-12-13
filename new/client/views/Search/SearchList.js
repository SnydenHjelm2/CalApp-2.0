//Maybe just for dev purposes

import { PubSub } from "../../core/store/pubsub.js";
import { EVENTS } from "../../core/store/events.js";
import { apiRequest } from "../../services/api.js";
import { store } from "../../core/store/store.js";

const COLORS = [
    [246, 164, 130],
    [142, 196, 222],
    [215, 95, 76],
    [58, 147, 195],
];
const OPACITIES = [1, 0.75, 0.5];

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

        this._renderId = 0;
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
        if (data.length == 0 || data == null){
            return this.notFound();
        }
        const renderId = ++this._renderId;

        if (this.context == "calendars") {
            const cards = Promise.all(data.map(async (d) => {
                let creatorName = "unknown";
                try{
                    const creatorId = await this.getCreatorId(d.id);
                    if (creatorId) {
                        creatorName = await this.getCreatorName(creatorId);
                    }
                }
                catch (e) {
                    console.log("Kunde inte hämta skapare för :" + d.id + err);
                }
            }))

            if (renderId !== this._renderId) return;

            this.list.replaceChildren();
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
            this.list.replaceChildren();
            for (let d of data) {

                let circle = document.createElement("div");
                circle.classList.add("circle");
                
                let a = d.name.split(" ");
                let initials;
                if (a.length == 1) {
                     initials = a[0][0];
                } else {
                    initials = `${a[0][0]}${a[1][0]}`
                }
                circle.style.backgroundColor = this.getAvatarColor(initials);

                let initialP = document.createElement("p");
                initialP.textContent = initials;
                circle.appendChild(initialP);

                let name = document.createElement("h3");
                name.textContent = d.name;

                let btn = document.createElement("button-with-icon");
                btn.setAttribute("icon-type", "chat");
                btn.dataset.action = "open-chat";
                btn.dataset.event = EVENTS.VIEW.CHAT;
                btn.dataset.userId = d.id;

                let card = document.createElement("div");
                card.classList.add("user-card");
                card.append(circle, name, btn);
                this.list.appendChild(card);
            }
            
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

    notFound(){
        const div = document.createElement("div");
        div.classList.add("center");

        const polygon = document.createElement("span");
        polygon.classList.add("polygon");
        polygon.style.mask = `url(/assets/Polygon1.svg) center / contain no-repeat`;

        div.appendChild(polygon);
        
        const sadface = document.createElement("span");
        sadface.classList.add("sf");
        sadface.style.mask = `url(/assets/sadface.svg) center / contain no-repeat`;
        
        polygon.appendChild(sadface);
        
        const h2 = document.createElement("h2");
        h2.textContent = `No ${this.context} found.`;
        div.append(polygon, h2);
        this.list.replaceChildren(div);
    }

    getAvatarColor(initials) {
        let hash = 0;
        for (const ch of initials.toUpperCase()) {
            hash = (hash * 31 + ch.codePointAt(0)) >>> 0;
        }

        const color = COLORS[hash % COLORS.length];
        const opacity = OPACITIES[Math.floor(hash / COLORS.length) % OPACITIES.length];

        return `rgba(${color.join(",")}, ${opacity})`;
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