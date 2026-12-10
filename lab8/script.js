const form1 = document.getElementById("form1");
const input1 = document.getElementById("input1");
const result1 = document.getElementById("result1");

form1.addEventListener("submit", function (event) {
    event.preventDefault()

    let s = 0;
    let n = Number(input1.value);
    while (n > 0) {
        s += n % 10;
        n = Math.floor(n / 10);
    }
    let k = s;
    let p = 0;
    while (k > 0) {
        p = p * 10 + k % 10;
        k = Math.floor(k / 10);
    }

    if (p == s) {
        result1.textContent = "Цифрүүдийн нийлбэр " + s + ", цифрүүдийн нийлбэр палиндром мөн";
    }
    else {
        result1.textContent = "Цифрүүдийн нийлбэр " + s + ", цифрүүдийн нийлбэр палиндром биш";

    }
}
)


const form2 = document.getElementById("form2");
const input2 = document.getElementById("input2");
const result2 = document.getElementById("result2");

form2.addEventListener("submit", function (event) {
    event.preventDefault()

    const speed = Math.floor(7 / 3.6);

    let distance = Number(input2.value);
    let time = Math.round(distance / speed);

    let minute = Math.floor(time / 60);
    let second = time - minute * 60;

    let secondRounded = Math.round(time);

    result2.textContent = "Туулайг гүйцэх хугацаа: " + minute + " минут, " + second + " секунд" + ", ойролцоогоор " + secondRounded + " секунд";
}
)

const form3 = document.getElementById("form3");
const input3 = document.getElementById("input3");
const result3 = document.getElementById("result3");

form3.addEventListener("submit", function (event) {
    event.preventDefault()

    const x = Number(input3.value);

    let orts = 0;
    if (x < 36) {
        orts = Math.floor(x / 36) + 1;
    } else {
        orts = Math.floor((x - 1) / 36) + 1;
    }
    let temp = x - (orts - 1) * 36;
    let davhar = Math.floor((temp - 1) / 4) + 1;
    let haalga = 0;
    if (temp % 4 === 0) {
        haalga = 4;
    } else {
        haalga = temp % 4;
    }

    result3.textContent = "Орц: " + orts + ", давхар: " + davhar + ", хаалга: " + haalga;
}
)

const form4 = document.getElementById("form4");
const input41 = document.getElementById("input41");
const input42 = document.getElementById("input42");
const input43 = document.getElementById("input43");
const input44 = document.getElementById("input44");
const input45 = document.getElementById("input45");
const result4 = document.getElementById("result4");

form4.addEventListener("submit", function (event) {
    event.preventDefault()

    const x1 = Number(input41.value);
    const x2 = Number(input42.value);
    const x3 = Number(input43.value);
    const x4 = Number(input44.value);
    const x5 = Number(input45.value);

    const array = [x1, x2, x3, x4, x5];

    function gcd(a, b) {
        while (b !== 0) {
            let remainder = a % b;
            a = b;
            b = remainder;
        }
        return a;
    }

    function lcm(a, b) {
        return (a * b) / gcd(a, b);
    }

    let result = x1;
    for (let i = 1; i < 5; i++) {
        result = lcm(result, array[i]);
    }

    result4.textContent = "ХБЕХ: " + result;
}
)

const form5 = document.getElementById("form5");
const input5 = document.getElementById("input5");
const result5 = document.getElementById("result5");

form5.addEventListener("submit", function (event) {
    event.preventDefault()

    const x = Number(input5.value);
    const now = new Date();
    const hour = now.getHours();

    let result = 0;
    if (hour >= 6 && hour < 12) {
        result = x * x;
    }
    else if (hour >= 18 && hour < 24) {
        result = Math.sqrt(x);
    }
    else {
        result = "Тооцоолол хийх цаг болоогүй байна"
    }

    result5.textContent = "Үр дүн: " + result;
}
)