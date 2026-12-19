function quickApply(str, fn, ele, options={}) {
  if (!document.querySelector(ele) && ele != 'style') {
    console.error(`quickApply: selector \`${ele}\` not found!`)
    return
  }
  const {insert=false, pos='afterbegin', separator=' ', style: {isAnim=false, animName='anim', styleId='my-style'}={}} = options
  let data
  if (Array.isArray(str)) {
    data = str
  } else {
    data = str.split(separator)
  }
  if (/\|/.test(str)) data = data.map(s => s.split('|'))
  const Z = (fn) => data.map(fn).join('')
  if (ele == 'style') {
    const existStyle = document.querySelector('style#'+styleId)
    let cssRuleStr = isAnim ? `@keyframes ${animName}{`+Z(fn)+'}' : Z(fn)

    if (existStyle) {
      existStyle.innerHTML += cssRuleStr
    } else {
      let style = document.createElement('style')
      style.id = styleId
      style.innerHTML = cssRuleStr
      document.head.appendChild(style)
    }
  } else {
    if (insert) {
      document.querySelector(ele).insertAdjacentHTML(pos, Z(fn))
    } else {
      document.querySelector(ele).innerHTML = Z(fn)
    }
  }
}

function quickQuery(str, sign='', separator=' ') {
  return str.split(separator).map(s => document.querySelector(sign+s))
}

const queryAll = (str, scope=document, separator = " ") => {
  if (!str.includes(separator)) {
    return scope.querySelectorAll(str);
  } else {
    return str.split(separator).map((s) => scope.querySelector(s));
  }
};

const addPrefix = (prefix, str, separator=' ') => str.split(separator).map(s=>prefix+s).join(separator)

const paddingZero = (num) => {
  return num.toString().padStart(2,'0')
}

const elesArr = (str, sign, separator=' ') => str.split(separator).map(s => document.querySelector(sign+s))

const logicCheck = (arr, type = 'and') => type === 'and' ? arr.every(Boolean) : arr.some(Boolean)

const singleQuery = s => document.querySelector(s)
const capitalize = s => s.at(0).toUpperCase()+s.slice(1)

const activeLink = (str, fn = () => {}) => {
  let list = queryAll(str)
  list[0].classList.add("active")
  list.forEach((item,i) => item.onclick = () => {
    list.forEach((item) => item.classList.remove("active"))
    item.classList.add("active")
    fn(item,i)
  })
}

const showCalendar = (str, sign='#') => {
  const eles = elesArr(str, sign)
  let lang = navigator.language
  let date = new Date()

  let month = date.toLocaleString(lang, { month: "long" })
  let weekday = date.toLocaleString(lang, { weekday: "long" })
  let day = String(date.getDate()).padStart(2, '0')
  let year = date.getFullYear()
  const rizi = [month, weekday, day, year]

  eles.forEach((s, i) => s.innerHTML = rizi[i])
}

const comingSoon = (ele="#launch") => {
  const countDownDate = new Date(`Jan 1, ${new Date().getFullYear()+1} 00:00:00`).getTime()
  const x = setInterval(() => {
    const now = new Date().getTime()
    const distance = (countDownDate - now) / 1000
    const dhms = [distance / 86400, distance % 86400 / 3600, distance % 3600 / 60, distance % 60].map(s => Math.floor(s))
    if (Array.isArray(ele)) {
      ele.forEach((s, i) => singleQuery(s).innerHTML = paddingZero(dhms[i]))
    }
    else {
      singleQuery(ele).innerHTML = 'dhms'.split('').map((s, i) => paddingZero(dhms[i])+s).join(' ')
    }
    if (distance < 0) {
      clearInterval(x)
      if (Array.isArray(ele)) {
        ele.forEach(s => singleQuery(s).innerHTML = '00')
      } else {
        singeQuery(ele).innerHTML = 'EXPIRED'
      }
    }
  }, 1000)
}

const analogClock = (str, sign='.') => {
  const hms = elesArr(str, sign)

  const updateClock = () => {
    const now = new Date()
    const s = now.getSeconds() * 6
    const m = now.getMinutes() * 6 + s / 60
    const h = (now.getHours() % 12) * 30 + m / 12
    const arr = [h, m, s]

    hms.forEach((s, i) => s.style.transform = `rotate(${arr[i]}deg)`)
  }

  setInterval(updateClock, 1000)
  updateClock()
}

const digitalClock = (str, sign='.') => {
  const hmsp = elesArr(str, sign)

  const updateClock = () => {
    const now = new Date()
    const s = now.getSeconds()
    const m = now.getMinutes()
    const h = now.getHours()
    const ampm = h >= 12 ? 'PM' : 'AM'
    const arr = [h > 12 ? h-12 : h, m, s].map(n => n < 10 ? '0'+n : n)
    
    hmsp.forEach((s, i) => s.innerHTML = [...arr, ampm][i])
  }

  setInterval(updateClock, 1000)
  updateClock()
}

const calculator = (json) => {
	quickApply('AC DEL % / 7 8 9 × 4 5 6 - 1 2 3 + 0 . =', json.quickApply.fn, json.quickApply.parentEle) 

	const [display, decimal, equal, clear, del] = json.queries.sepArrFn()
	const operator = queryAll(json.queries.operator)
	const number = queryAll(json.queries.number)
	let saveValue = ''

	number.forEach(el => {
		el.onclick = () => {
			if (saveValue == '0') {
				saveValue = ''
				saveValue += el.textContent
			} else {
				saveValue += el.textContent
			}
			display.textContent = saveValue
		}
	})

	operator.forEach(el => {
		el.onclick = () => {
			let checkOpr = display.textContent.slice(-1)
			if ('+-%×/'.includes(checkOpr)) return
			saveValue += el.textContent
			display.textContent = saveValue
		}
	})

	decimal.onclick = () => {
		let abc = display.textContent.split(/[+%×/-]/).pop()
		if (abc.includes('.')) return
		saveValue += decimal.textContent
		display.textContent = saveValue
	}

	equal.onclick = () => display.textContent = (saveValue = Math.round(eval(display.textContent.replaceAll('×', '*')) * 1e10) / 1e10)
	clear.onclick = () => display.textContent = (saveValue = 0)
	del.onclick = () => display.textContent = ((saveValue = display.textContent.slice(0,-1)) == '' ? '0' : saveValue)
}

const arrStr = (len, fn, concat=',') => {
  if (Array.isArray(len)) return Array.from(len).map(fn).join(concat)
  return Array.from({length: len}, fn).join(concat)
}

const strToArr = (str, separator=' ') => {
  const arr = str.split(separator)
  if (/\|/.test(str)) return arr.map(s => s.split('|'))
  return arr
}
