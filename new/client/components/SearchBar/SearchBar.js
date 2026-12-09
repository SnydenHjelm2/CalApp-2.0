
import { EVENTS } from "../../core/store/events.js";
import { PubSub } from "../../core/store/pubsub.js";
import { store } from "../../core/store/store.js";
import { apiRequest } from "../../services/api.js";


const FILTER_RESOURCES = {
    HOME:   { default: ["events"] },
    CALS:   { default: ["calendars"] },
    SEARCH: { default: ["events"], EVENT: ["events"], CAL: ["calendars"], USER: ["users"] },
    CHAT:   { default: ["users", "calendars"], ALL: ["users", "calendars"], CAL: ["calendars"], DM: ["users"] },
};

const LABELS = { events: "events", calendars: "calendars", users: "users" };


export class SearchBar extends HTMLElement {
    constructor() {
        super();
        this.attachShadow({ mode: "open" });
        this.sub();
        this.context;
        this.searchResult;
        this.input = document.createElement("input");
        this.unsubs = [];

        //Use a separate CSS file, link it in the shadowRoots innerHTML
        this.shadowRoot.innerHTML = `
            <link rel="stylesheet" href="./assets/style.css">
            <link rel="stylesheet" href="./components/SearchBar/searchStyle.css">
        `;
    }

    render() {
        let searchWrapper = document.createElement("div");
        searchWrapper.classList.add("search-wrapper");
        
        this.input.type = "search";
        this.input.classList.add("search-bar");
        
        const button = document.createElement("button-with-icon");
        button.setAttribute("icon-type", "search");
        button.dataset.searchAction = "search";
        button.dataset.event = EVENTS.SEARCH[this.resources[0].toUpperCase()];
        button.classList.add("search-button");
        button.setAttribute("aria-label", "Search");
        searchWrapper.append(this.input, button);
        this.shadowRoot.appendChild(searchWrapper)
        
        let searchTimer;

        this.input.addEventListener("input", () => {
            clearTimeout(searchTimer);
            if (this.input.value.length > 2) {
                searchTimer = setTimeout(() => {
                    PubSub.publish(button.dataset.event, this.input.value);
                    this.search(this.input.value)}, 2000);
            }
        })

        button.addEventListener("click", () => {
            PubSub.publish(button.dataset.event, this.input.value);

            clearTimeout(searchTimer);
            this.search(this.input.value);
        })
    }

    sub() {
        const filters = EVENTS.FILTER[this.context];
        const map = FILTER_RESOURCES[this.context];
        if (!filters || !map) return;

        for (const [key, eventName] of Object.entries(filters)) {
            this.unsubs.push(
                PubSub.subscribe(eventName, () => {
                    this.setResources(map[key] ?? map.default);
                    this.filter = eventName.split("::")[2];
                })
                )
        }
        this.setResources(map.default);
        
    }

    setResources(resources) {
        this.resources = resources;
        const label = resources.map(r => LABELS[r]).join(" or ");
        this.input.placeholder = `Search ${label}...`;
    }
                
    connectedCallback() {
        this.context = this.getAttribute("context");
        this.sub();
        this.render();
    }


    async search(input){
        const q = input.trim().toLowerCase();
        const searchAction = `Search action in: ${this.context}`;
        if (this.context == "SEARCH"){
            const req = await apiRequest(searchAction, `${this.resources[0]}`, "GET");
            if (req.statusText == "OK") {

                ///KOLLA isPublic

                const results = req.body.filter(x => x.name.toLowerCase().includes(q));
                if (results) {
                    PubSub.publish(EVENTS.SEARCH.RESULT[this.resources[0].toUpperCase()], results, true);
                } else {
                PubSub.publish(EVENTS.SEARCH.RESULT[this.resources[0].toUpperCase()], {results: "Not found"}, true);
                }
            } else {
                console.log(req);
            }
        } else {
            const userId = store.getState().user.id;
            const resource = store.getState()[this.resources[0]];
            if (this.context == "HOME") {
                const usersEvents = store.getState().users_events;
                const invited = [];
                const host = [];
                const upcoming = [];

                for(const x of usersEvents){
                    if (x.isCreator == 1){
                        host.push(x);
                    }
                    if(x.isComing == 0 && x.isNotComing == 0 && x.isInterested == 0 && x.isCreator == 0) {
                        invited.push(x);
                    }
                    if (x.isComing == 1 || x.isInterested == 1 || x.isCreator == 1) {
                        upcoming.push(x);
                    }
                }

                switch (this.filter) {
                    case "invited":
                        let filteredInvited = resource.filter(x => invited.find(y => y.eventId == x.id)).filter(ev => ev.name.toLowerCase().includes(q) || ev.description.toLowerCase().includes(q));
                        PubSub.publish(EVENTS.SEARCH.RESULT[this.resources[0].toUpperCase()], filteredInvited, true);
                        break;
                    case "hosting": 
                        let filteredHosting = resource.filter(x=> host.find(y => y.eventId == x.id)).filter(ev.name.toLowerCase().includes(q) || ev.description.toLowerCase().includes(q));
                        PubSub.publish(EVENTS.SEARCH.RESULT[this.resources[0].toUpperCase()], filteredHosting, true);
                        break;
                    
                    default:
                        let filteredUpcoming = resource.filter(x => upcoming.find(y => y.eventId == x.id)).filter(ev => ev.name.toLowerCase().includes(q) || ev.description.toLowerCase().includes(q));
                        PubSub.publish(EVENTS.SEARCH.RESULT[this.resources[0].toUpperCase()], filteredUpcoming,  true);
                        break;
                    
                }
            } else if (this.context == "CALS") {
                const privateCals = [];
                const publicCals = [];

                for (const x of resource) {
                    x.isPublic == 1 ? publicCals.push(x) : privateCals.push(x);
                }

                switch (this.filter) {
                    case "public": 
                        let filteredPublic = publicCals.filter(x => x.toLowerCase().includes(q));
                        PubSub.publish(EVENTS.SEARCH.RESULT[this.resources[0].toUpperCase()], filteredPublic,  true);
                        break;
                    case "private": 
                        let filteredPrivate = privateCals.filter(x => x.toLowerCase().includes(q));
                        PubSub.publish(EVENTS.SEARCH.RESULT[this.resources[0].toUpperCase()], filteredPrivate,  true);
                        break;
                    default: 
                        let filteredAll = resource.filter(x => x.toLowerCase().includes(q));
                        PubSub.publish(EVENTS.SEARCH.RESULT[this.resources[0].toUpperCase()], filteredAll, true);
                        break;

                }
            } else if (this.context == "CHAT") {
                const calendars = store.getState().calendars;
                const users = store.getState().users;
                let filteredCals = calendars.filter(x => x.name.toLowerCase().includes(q));
                let filteredUsers = users.filter(x => x.name.toLowerCase().includes(q));
                switch (this.filter) {
                    case "all":
                        PubSub.publish(EVENTS.SEARCH.RESULT[this.resources[0].toUpperCase()], [...filteredCals, ...filteredUsers]);
                        break;
                    case "dm":
                        PubSub.publish(EVENTS.SEARCH.RESULT[this.resources[0].toUpperCase()], filteredUsers);
                        break;
                    case "cal": 
                        PubSub.publish(EVENTS.SEARCH.RESULT[this.resources[0].toUpperCase()], filteredCals);
                        break;
                    default:
                        PubSub.publish(EVENTS.SEARCH.RESULT[this.resources[0].toUpperCase()], [...filteredCals, ...filteredUsers]);
                        break;
                }   
            } else if (this.context == "PEOPLE") {
                const usersUsers = store.getState().users_users;
                const users = store.getState.users;

                const blocked = [];
                const friends = [];
                const request = [];

                for (x of usersUsers) {
                    if (x["1blocks2"] == 1 && x.user1Id == userId) {
                        blocked.push(users.find(x.user2Id));
                    }
                    if (x["2blocks1"] == 1 && x.user2Id == userId) {
                        blocked.push(users.find(x.user1Id == userId));
                    }
                    if (x.friends == 1) {
                        //Antar att man kan vara vänner och ha blockat någon, vill man inte se dom i vänlistan då?
                        if (x.user1Id == userId || x.user2Id == userId) {
                            let friend = user1Id == userId ? user2Id : user1Id;
                            friends.push(users.find(x => x.id == friend.id));
                        }
                    }
                    if (x.friends == 0 && x["2blocks1"] == 0 && x["1blocks2"] == 0) {
                        request.push(users.find(x => userId == user1Id ? x.id == user2Id : x.id == user1Id));
                    }
                }

                switch (this.filter) {
                    case "friends":
                        PubSub.publish(EVENTS.SEARCH.RESULT[this.resources[0]], friends.filter(x.name.toLowerCase().includes(q) || x.email.toLowerCase().includes(q)));
                        break;
                    case "blocked":
                        PubSub.publish(EVENTS.SEARCH.RESULT[this.resources[0]], blocked.filter(x.name.toLowerCase().includes(q) || x.email.toLowerCase().includes(q)));
                        break;
                    case "request":
                        PubSub.publish(EVENTS.SEARCH.RESULT[this.resources[0]], request.filter(x.name.toLowerCase().includes(q) || x.email.toLowerCase().includes(q)));
                        break;
                    default:
                        PubSub.publish(EVENTS.SEARCH.RESULT[this.resources[0]], users.filter(x.name.toLowerCase().includes(q) || x.email.toLowerCase().includes(q)))
                }

            }
            else {
                PubSub.publish(EVENTS.SEARCH.RESULT.USERS, users.filter(x => x.name.toLowerCase().includes(q) || x.email.includes(q)));
            }
        }
    }

    disconnectedCallback() {
        this.unsubs.forEach(unsub => unsub());
    }


}

customElements.define("search-bar", SearchBar);

//<search-bar context="HOME / CALENDARS / CHAT / etc." >