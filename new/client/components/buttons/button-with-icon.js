import { PubSub } from "../../core/store/pubsub.js";
import { EVENTS } from "../../core/store/events.js";

const ICON_ROOT = "/assets/ButtonIcons/";
const ICONS = ["add", "back", "chat", "close"];

export class ButtonWithIcon extends HTMLElement{
    constructor() {
        super();
        this.attachShadow({ mode: "open" });
        this.sub();
        this.btn = document.createElement("button");
        this.icon = document.createElement("span");
        //Use a separate CSS file, link it in the shadowRoots innerHTML
        this.shadowRoot.innerHTML = `
            <link rel="stylesheet" href="assets/style.css">
        `;

    }


    render() {
        //Render HTML (via createElement)
        //let btn = document.createElement("button");
        this.iconType = this.getAttribute("icon-type");
        console.log(this.iconType);
        this.btn.classList.add("btn-with-icon");

        this.icon.ariaHidden = true;
        this.icon.classList.add("btn-icon");
        
        this.icon.style.mask = `url(${ICON_ROOT}${this.iconType}.svg) center / contain no-repeat`;
        //this.icon.style.webkitMask = `url(${iconRoot}${icons.map(x => x == this.getAttribute(this.iconType))}.svg) center / contain no-repeat`);
        this.btn.appendChild(this.icon);

        this.shadowRoot.appendChild(this.btn);
    }

    sub() {
        //PubSub subscriptions go here, should be called in constructor

    }

    connectedCallback() {
        this.iconType = this.getAttribute("icon-type");
        this.render();

        this.shadowRoot.addEventListener("click", () => {
            console.log("CLICK")
            let action = this.dataset.action;

            if(action === "close" || action == "open") {
                let event = this.dataset.event;
                PubSub.publish(event,{}, true)
            }


            if(action == "remove-user" || action == "add") {
                let event = this.dataset.event;
                let userId = this.dataset.userId;
                PubSub.publish(event, {userId}, true);

            }

            if(action == "open-chat") {
                let event = this.dataset.event;
                //Not sure what is needed here
                let msgId = this.dataset.msgId;
                PubSub.publish(event, {msgId}, true );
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
customElements.define("button-with-icon", ButtonWithIcon);

//Exempel på användning:
//<button-with-icon iconType="Close" data-action="close" data-event="popup::close::event"></button-with-icon>

//OPEN
//<button-with-icon icon-type="open", data-action="add-user", data-event"button::user::add" data-user-id=" [insert user id] "></button-with-icon>

