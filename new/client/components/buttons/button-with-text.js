import { PubSub } from "../../core/store/pubsub.js";
import { EVENTS } from "../../core/store/events.js";
import { apiRequest } from "../../services/api.js";

export class ButtonWithText extends HTMLElement{
    constructor() {
        super();
        this.attachShadow({ mode: "open" });
        this.sub();
        this.btn = document.createElement("button");
        //Use a separate CSS file, link it in the shadowRoots innerHTML
        this.shadowRoot.innerHTML = `
            <link rel="stylesheet" href="assets/style.css">
        `;

        this.render();
    }

    async create(resource, payload){
        try {
            let data = await apiRequest(resource, "POST", payload);
            PubSub.publish(EVENTS.API.RESPONSE.RECEIVED.SUCCESS, { action: "create", resource, data }, true);
        }
        catch(error){
            PubSub.publish(EVENTS.API.RESPONSE.RECEIVED.FAILED, { action: "create", resource, error: error.message }, true)
        }
        
    }

    render() {
        //Render HTML (via createElement)
        //let btn = document.createElement("button");
        this.btn.textContent = this.getAttribute("text");
        this.btn.classList.add("btn-with-text");
        this.btn.classList.add("btn");
        this.shadowRoot.appendChild(this.btn);
    }

    sub() {
        //PubSub subscriptions go here, should be called in constructor

    }

    connectedCallback() {

        this.shadowRoot.addEventListener("click", () => {
            console.log("CLICK")
            let action = this.dataset.action;
    
            if(action === "create") {
                this.create(this.getAttribute("url"), this.getAttribute("payload"));
            }

            if(action === "close") {
                //context = "NEW_EVENT" || "EVENT" || "EDIT EVENT" || CAL 
                let event = this.dataset.event;
                PubSub.publish(event,{}, true)
            }

            if (action === "open") {
                let event = this.dataset.event;
                PubSub.publish(event, {}, true);
            }

            if(action == "add-user") {
                let event = this.dataset.event;
                let userId = this.dataset.userId;
                PubSub.publish(event, {userId}, true);
                this.setAttribute("text", "Remove");
                this.dataset.event = EVENTS.BUTTON.USER.REMOVE;
                this.dataset.action = "remove-user";
                this.setAttribute("text", "Remove");
                this.btn.textContent = this.getAttribute("text");
            }

            if(action == "remove-user") {
                let event = this.dataset.event;
                let userId = this.dataset.userId;
                PubSub.publish(event, (userId), true)
                this.dataset.event = EVENTS.BUTTON.USER.ADD;
                this.dataset.action = "add-user";
                this.setAttribute("text", "Add");
                this.btn.textContent = this.getAttribute("text");
            }
        });
    }

    disconnectedCallback() {
        
    }

    pubevent() {
        //Publish appropriate event
        PubSub.publish("event::name");
    }
}
customElements.define("button-with-text", ButtonWithText);

//Exempel på användning:
//<button-with-text text="Close" data-action="close" data-event="popup::close::event"></button-with-text>

//ADD
//<button-with-text text="Add", data-action="add-user", data-event"button::user::add" data-user-id=" [insert user id] "></button-with-text>

