import netlifyIdentity from "netlify-identity-widget"

export const auth = netlifyIdentity

export function initIdentity() {
    netlifyIdentity.init()
}
