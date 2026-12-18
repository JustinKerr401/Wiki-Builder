// Store pages from database
let pages = []

async function init(){
    const response = await fetch('/wikiSettings')
    const settings = await response.json()
    document.body.style.backgroundImage = `url("/images/${settings.backgroundImage}")`;
    const logoAddress = settings.logo

    // Favicon
    const icon = document.createElement("link")
    icon.rel = "icon"
    icon.href = `../images/Wiki Builder Icon.png`
    document.head.appendChild(icon)

    // Font
        // Get the font and add reference to header
    const wikiFontResponse = await fetch('/currentWikiFont')
    const wikiFont = await wikiFontResponse.json()
    const wikiColorPull = await fetch('/currentWikiColor')
    const wikiColor = await wikiColorPull.json()
    const fontUrlName = wikiFont.wikiFont.replace(/ /g, '+');

    const font = document.createElement("style")
    font.textContent = `
        @import url('https://fonts.googleapis.com/css2?family=${fontUrlName}&display=swap');
    `;
    document.head.appendChild(font)
        // Add font to headers
    const headerFont = document.createElement("style")
    headerFont.textContent = `
        h1, h2, h3, h4, #header a, .searchLink, .searchLink:visited, .mainDropDown{
            font-family: ${wikiFont.wikiFont}
        }
        header, .mainDropDown, .secondaryDropDown{
            background-color: color-mix(in srgb, ${wikiColor.color} 90%, transparent)
        }
    `;
    document.head.appendChild(headerFont)

    // Style sheet
    const styles = document.createElement("link")
    styles.rel = "stylesheet"
    styles.href = "../css/style.css"
    document.head.appendChild(styles)

    // Script for header icon
    const iconScript = document.createElement("script")
    iconScript.src = "https://kit.fontawesome.com/8ed424e5ef.js"
    iconScript.crossOrigin = "anonymous"
    document.head.appendChild(iconScript)

    // Build (header)
    const header = document.createElement("header")
    header.id = "header"
    const firstChild = document.body.firstElementChild
    document.body.insertBefore(header, firstChild)

    // Insert the rest of the items
    const logo = document.createElement("a")
    logo.innerHTML = `<img src='/images/${logoAddress}' id='logo'>`
    logo.href = "/Home"
    header.appendChild(logo)

    // Insert a link for every 
    const res = await fetch('/titles')
    const json = await res.json()
    for (let ob of json){
        if (ob.parent === "root" && ob.title !== "Home" ) pages.push(ob.title)
    }
    pages.sort((a, b) => a.localeCompare(b, undefined, { sensitivity: 'base' }));
    for (let page of pages){
        const holder = document.createElement("div")
        holder.classList.add("headerLinkHolder")
        header.appendChild(holder)
        const link = document.createElement("a")
        link.href = `/${encodeURIComponent(page)}`
        link.textContent = page.toUpperCase()
        link.classList.add("headerLink")
        holder.appendChild(link)
            // Event listeners focused on expanding the 
        holder.addEventListener("mouseenter", async () => {
            await headerHover(true, holder, page)
        })
        holder.addEventListener("mouseleave", async () => {
            await headerHover(false, holder, page)
        })
    }
    // Search bar
    const search = document.createElement("input")
    search.type = "text"
    search.placeholder = "Search"
    search.id = "searchBar"
    header.appendChild(search)

    // Search bar functionality
    search.addEventListener("keydown", function(event) {
        if (event.key === "Enter") {
            if (search.value != '') window.location.href = `/search/${search.value}`;
        }
    });

    // Create a page
    const create = document.createElement("a")
    create.textContent = "Create a Page"
    create.href = "/create%20page"
    create.classList.add("headerLink")
    header.appendChild(create)
    // See all pages
    const graph = document.createElement("a")
    graph.textContent = "Pages Graph"
    graph.href = "/graph"
    graph.classList.add("headerLink")
    header.appendChild(graph)
    // Wiki selector icon
    const wikiSelector = document.createElement("i")
    wikiSelector.classList.add("fa-solid", "fa-gear", "fa-3x")
    wikiSelector.title = "Wiki Selector"
    wikiSelector.addEventListener("mouseenter", () => {
        wikiSelector.style.color = "hsl(0, 0%, 30%)"
    })
    wikiSelector.addEventListener("mouseleave", () => {
        wikiSelector.style.color = "hsl(0, 0%, 0%)"
    })
    wikiSelector.addEventListener("click", () => {
        window.location.href = "/wiki%20selector";
    })
    header.appendChild(wikiSelector)
    // buttons to move to top and bottom of page
    const upbtn = document.createElement("button")
    upbtn.textContent = "⯅"
    upbtn.onclick = function(){
        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        })
    }
    upbtn.style.position = "fixed"
    upbtn.style.bottom = "80px"
    upbtn.style.right = "20px"
    upbtn.style.fontSize = "2rem"
    upbtn.style.borderRadius = "50%"
    upbtn.style.color = "black"
    upbtn.classList.add("moveBtn")
    document.body.appendChild(upbtn)

    const downbtn = document.createElement("button")
    downbtn.textContent = "⯆"
    downbtn.onclick = function(){
        window.scrollTo({
            top: document.body.scrollHeight,
            behavior: 'smooth'
        })
    }
    downbtn.style.position = "fixed"
    downbtn.style.bottom = "20px"
    downbtn.style.right = "20px"
    downbtn.style.fontSize = "2rem"
    downbtn.style.borderRadius = "50%"
    downbtn.style.color = "black"
    downbtn.classList.add("moveBtn")
    document.body.appendChild(downbtn)
}

// The code that runs every time a mouse hovers over or off a link in the navbar
async function headerHover(mouseOver, holdingDiv, pageName){
    // If mouse is moving OFF, clear the dropdowns and return
    if (!mouseOver) {
        holdingDiv.querySelectorAll("div").forEach(div => {
            div.remove()
        })
        return
    }

    // Get children pages of the current hovering link
    const res = await fetch('/titles');
    let children = (await res.json()).filter(p => p.parent == pageName);
    // Iterate through the sections of parent page
    const contentsPull = await fetch(`/contents/${pageName}`);
    const contents = await contentsPull.json()

        // Building dropdown menu
    const mainDropDown = document.createElement("div")
    // Info regarding where to put the dropdown
    const rect = holdingDiv.getBoundingClientRect()
    // Set its classlist
    mainDropDown.classList.add("mainDropDown")
    // Set its dimensions and position
    mainDropDown.style.position = "absolute";
    mainDropDown.style.top = `${rect.bottom + window.scrollY}px`;
    mainDropDown.style.left = `${rect.left + window.scrollX}px`;
    mainDropDown.style.width = `${rect.width}px`;
    // Append div
    holdingDiv.appendChild(mainDropDown)

    // Iterate over each section, and go through looking for links to subPages (while noting the preceding headers)
    let header = ""
    let subPages = []
    for (let section of contents.sections){
        for (let keyValuePair of Object.entries(section)){
            const headers = ["1h", "2h", "3h"]

            // Test if the keyValuePair satisfies either condition

                // Case of a new header
            if (headers.includes(keyValuePair[0].slice(0, 2))){
                // Create drop down element if there are subPages attached to the last header
                if (subPages.length > 0) {
                    createDropDownItem(mainDropDown, header, subPages)
                }
                // Reset holding variables
                subPages = []
                header = keyValuePair[1]
            }

                // Case of a page
            else if (keyValuePair[0].charAt(0) == "p" 
                    && children.some(child => child.title === keyValuePair[1]) 
                    && header !== pageName 
                    && header.charAt(0) !== "*" ){
                const index = children.findIndex(item => item.title === keyValuePair[1])
                if (index !== -1) {
                    subPages.push(children[index].title)
                    children.splice(index, 1)
                }
            }
        }
    }
    // Any final subpages to add?
    if (subPages.length !== 0) createDropDownItem(mainDropDown, header, subPages)
        // Add any children left over
    children.sort((a, b) => a.title.localeCompare(b.title));
    // If any of the children left over have their own children, give them their own drop downs
    for (let child of children){
        // Get all pages, check for sub children
        const res = await fetch('/titles')
        const json = await res.json()
        let subPages = []
        for (let ob of json){
            if (ob.parent === child.title) subPages.push(ob.title)
        }
        subPages.sort()
        // If there are subPages, add them
        if (subPages.length > 0) {
            createDropDownItem(mainDropDown, child.title, subPages, true)
            children = children.filter(item => item.title !== child.title);
        }
    }
    // ANYONE LEFT OVER?!
    const headerLinkHolderRect = mainDropDown.parentElement.getBoundingClientRect()
    for (let child of children){
        const a = document.createElement("a")
        a.href = `/${child.title}`
        a.textContent = child.title
        a.style.width = `${headerLinkHolderRect.width}px`
        mainDropDown.appendChild(a)
        // Clear any other secondary drop downs if hovering over one of these links
        a.addEventListener("mouseenter", () => {
            document.querySelectorAll(".secondaryDropDown").forEach(dropdown => {
                dropdown.remove()
            })
        }) 
    }
}

// Create an option for the main drop down menu with it's own dropdown via an eventlistener
function createDropDownItem(mainDropDown, header, subPages, isLink){
    
    // Get relative locations to append to
    const headerLinkHolder = mainDropDown.parentElement
    const headerLinkHolderRect = headerLinkHolder.getBoundingClientRect()
    
    // Attach item to dom
    const text = isLink ? document.createElement("a") : document.createElement("p")
    text.textContent = `${header} >`
    if (isLink) text.href = `/${header}`
    text.style.width = `${headerLinkHolderRect.width}px`
    mainDropDown.appendChild(text)

    // Relative location of that item
    const textRect = text.getBoundingClientRect()

    // When hovering over the p element, create a secondary drop down
    text.addEventListener("mouseenter", () => {

        // Clear any other secondary drop downs if necessary
        document.querySelectorAll(".secondaryDropDown").forEach(dropdown => {
            dropdown.remove()
        })

        // The holding div for the drop down
        const secondaryDropDown = document.createElement("div")
        secondaryDropDown.style.position = "absolute";
        secondaryDropDown.style.left = `${headerLinkHolderRect.left + headerLinkHolderRect.width + window.scrollX}px`;
        secondaryDropDown.classList.add("secondaryDropDown")
        headerLinkHolder.appendChild(secondaryDropDown)

        // Fill the secondary drop down
        for (let subPage of subPages){
            const a = document.createElement("a")
            a.textContent = subPage
            a.href = `/${subPage}`
            secondaryDropDown.appendChild(a)
        }

        // Set drop down to proper height
        secondaryDropDown.style.bottom = `${headerLinkHolderRect.bottom - textRect.bottom}px`
        const sddRect = secondaryDropDown.getBoundingClientRect()
        if (sddRect.top < headerLinkHolderRect.bottom){
            secondaryDropDown.style.bottom = "auto"
            secondaryDropDown.style.top = `${headerLinkHolderRect.bottom - headerLinkHolderRect.top}px`
        }
    })
}

init()