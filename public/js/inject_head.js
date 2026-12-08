// Store pages from database
let pages = []

async function init(){
    // Get wiki settings + set background image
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
    const fontUrlName = wikiFont.wikiFont.replace(/ /g, '+');

    const font = document.createElement("style")
    font.textContent = `
        @import url('https://fonts.googleapis.com/css2?family=${fontUrlName}&display=swap');
    `;
    document.head.appendChild(font)
        // Add font to headers
    const headerFont = document.createElement("style")
    headerFont.textContent = `
        h1, h2, h3, h4, #header a, .searchLink, .searchLink:visited, .dropDown1, .dropDown1 *{
            font-family: ${wikiFont.wikiFont}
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

    // Add links to pages where the parent is the root
    const res = await fetch('/titles')
    const json = await res.json()
    for (let ob of json){
        if (ob.parent === "root" && ob.title !== "Home" ) pages.push(ob.title)
    }
    pages.sort((a, b) => a.localeCompare(b, undefined, { sensitivity: 'base' }));
    for (let page of pages){
        const div = document.createElement("div")
        div.classList.add("navbarDiv")
        header.appendChild(div)
        const link = document.createElement("a")
        link.href = `/${encodeURIComponent(page)}`
        link.textContent = page.toUpperCase()
        div.appendChild(link)
        div.addEventListener("mouseenter", async () => {
            await buildDropDowns(page, div, "on")
        })
        //div.addEventListener("mouseleave", async () => {
            //await buildDropDowns(page, div, "off")
        //})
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
    header.appendChild(create)
    // See all pages
    const graph = document.createElement("a")
    graph.textContent = "Pages Graph"
    graph.href = "/graph"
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

async function buildDropDowns(referenceText, reference, onOrOff){
    // Remove all dropdowns and exit if hover has ended
    if (onOrOff == "off") {
        document.querySelectorAll(".dropDown1").forEach(dropDown => {
            dropDown.remove()
        })
        return
    }

    // Get info about where to put the drop down
    const rect = reference.getBoundingClientRect()
    const parentRect = reference.parentElement.getBoundingClientRect()

    const div = document.createElement("div")
    div.classList.add("dropDown1")

    // Set its dimensions and position
    div.style.position = "absolute";
    div.style.top = `${parentRect.bottom + window.scrollY}px`;
    div.style.left = `${rect.left + window.scrollX}px`;
    div.style.width = `${rect.width}px`;

    // Add DIV to the DOM
    reference.appendChild(div);

        // Build the contents of the dropdown menu
    // Get children pages
    const res = await fetch('/titles');
    const children = (await res.json()).filter(p => p.parent == referenceText);
    // Iterate through the sections of parent page
    const contentsPull = await fetch(`/contents/${referenceText}`);
    const contents = await contentsPull.json()
    let header = ""
    let subPages = []
    // Iterate over each keyValue pair in the page contents
    for (let section of contents.sections){
        const keyValues = Object.entries(section)
        for (let keyValue of keyValues){
            const headers = ["1h", "2h", "3h"]
            // If encountering a new header, note it
            if (headers.includes(keyValue[0].slice(0, 2))){
                // Append to option to div (if there are any children)
                if (subPages.length !== 0) buildDropDownOptions(div, header, subPages)
                header = keyValue[1]
                subPages = []
            }
            // If encountering a child page, not it
            if (keyValue[0].charAt(0) == "p" && children.some(child => child.title === keyValue[1])){
                const index = children.findIndex(item => item.title === keyValue[1])
                if (index !== -1) {
                    subPages.push(children[index].title)
                    children.splice(index, 1)
                }
            }
        }
    }
    // If a header is encountered, note it
        // After a given header, note all web pages
    // If a second header is encountered, finalize the previous one
        // If there are no noted web pages, delete
        // If the noted web pages are included in children, add them to 2nd drop down
        // Append
}

function buildDropDownOptions(reference, header, subPages){
    console.log("Header: ", header, "\nSubpages: ", subPages)
    // Set div for optimal mouseenter + mouseleave
    const div = document.createElement("div")
    reference.appendChild(div)
    // Referencing dimensions
    const rect = reference.getBoundingClientRect()
    const divRect = div.getBoundingClientRect()
    // Create drop down openers
    const text = document.createElement("p")
    text.style.color = "black"
    text.style.textDecoration = "none"
    text.style.fontSize = "20px"
    text.textContent = header
    text.style.padding = "10px"
    text.style.margin = "0px"
    text.style.width = `${rect.width}px`
    text.style.boxSizing = "border-box"
    div.appendChild(text)
    // Now, set the second drop down menu
    div.addEventListener("mouseenter", async () => {
        // Create div to store links
        const linkDiv = document.createElement("div")
        // Set its metadata
        linkDiv.style.position = "absolute";
        linkDiv.style.top = `${rect.top + window.scrollY}px`
        linkDiv.style.left = `${divRect.right + window.scrollX}px`
        linkDiv.classList.add("dropDown2")
        // Add DIV to the DOM
        div.appendChild(linkDiv);
        // Append links
        for (let link of subPages){
            console.log(link)
            const a = document.createElement("a")
            a.style.color = "black"
            a.style.textDecoration = "none"
            a.style.fontSize = "20px"
            a.textContent = link
            a.href = `/${link}`
            linkDiv.appendChild(a)
            console.log("appended link to linkDiv")
        }
    })
}

init()