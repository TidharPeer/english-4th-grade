const sheets=`autumn basketball beautiful boots children climb cloud coat cold come dress eat eyes father funny game
good_for_you home ice_cream make mother mouth near nose okay old pants park picture play pool shirt
shoes sky sleep snow socks spring stand store summer sunny they fly_a_kite play_football read_a_book _ _
book eraser notebook pencil board chair computer paper teacher school pupil brother sister house bird happy
bath dirty dinner drink:v smile doctor hospital bike elephant farm horse kitten lion penguin turtle cake
apple bread cheese juice potato soup tomato chicken chocolate cookie monkey kitchen car helmet train plane
bakery coffee fork knife king queen baby hero bear bee mouse fire lake door key star`.split(/\s+/)
const icons={}
for(const row of `🔁 again come_back
♾️ all
➕ and another too
↩️ back turn
🐘 big
👦 boy
👧 girl
↔️ but with
💪 can
✅ check good yes
☑️ choose
👋 come_on
✂️ cut
📚 desk
⚡ fast
❤️ favorite like
💭 feel know
🎊 fun wow
🙌 help
📍 here place there where
🦘 jump
🏠 live
🧑 mr
🪪 name
🚫 no not
🌙 pajamas
🏃 run
😢 sad
🪑 sit
🌳 tree
🧱 wall
💧 water wet
💼 work
⏰ when
❓ how what who why
😌 im_fine
✉️ address letter
🎨 art color draw
🏫 class grade lesson
🕊️ fly
👀 see look watch
💬 talk say tell text
🤝 friend meet nice
🆕 new
☎️ phone_number phone call
🏘️ town
🔤 english arabic hebrew learn
➕ math
🎵 music song sing
🏅 sports best
📓 homework
📅 week day friday saturday sunday monday tuesday wednesday thursday today_is
✍️ write
🍱 food lunch meal
🙋 want me need please thanks thank_you
👨‍👩‍👧 family
🧼 clean
⏰ wake_up time oclock what_time_is_it its_oclock its_half_past half_past
😋 hungry
🥤 thirsty drink:n cola
🙂 face
😨 scared
😴 tired rest
👥 people together we men women
👂 listen ears
🫣 behind
🚴 ride
🚶 walk go
🐾 animal pet
🎪 tricks show
🎯 try win
🏖️ beach
🌊 sea
🎂 birthday
🎁 bring gift
🎉 party great
😎 cool
💃 dance
🩱 swimsuit
🫴 take carry
👉 this right
🪵 floor wood table
📜 menu
🍇 fruit
🥩 meat
🛒 buy supermarket
🐣 little small
🛏️ bedroom bed
👚 clothes wear
🚪 come_in room
🛋️ living_room
🦸 cape
🪄 magic
🚏 bus_stop
🚦 cross_the_street street
🚌 driver drive bus
⚠️ be_careful
⌚ now
🐌 slowly slow
↔️ next_to
🚓 police policeman policewoman police_station
🚉 station
⛵ boat
➡️ going_to to
🚚 truck van
⬅️ from left
⬇️ go_down down under
⬆️ go_up high tall
🌧️ rain rainy
😠 angry mad
🩷 pink
🧁 bake
🕛 noon
📖 story read
💪 arm
💇 hair
⛺ camp
🌿 grass ground
🌷 garden
🏨 hotel
👣 in_front_of
🔒 close
🔓 open
🌅 east morning
🧭 north south west
📏 short long
🏁 start finish
🎸 band guitar
🧒 kid child
🎒 bag
⚽ ball football
🐱 cat
🐕 dog
🐇 rabbit
🦛 hippo
🐺 wolf
🦆 duck
🦈 fish
🐬 dolphin
🐔 hen
🐁 mice
🥕 carrot
🍳 egg
🥛 milk
🍊 orange:fruit
🟠 orange:color
🟡 yellow
🔴 red
🟤 brown
⚪ white
⚫ black
🟢 green
🔵 blue
🩶 gray
🌞 sun hot warm
🌬️ wind windy
⛄ snowman snowy winter
☁️ cloudy weather whats_the_weather_today
🪁 kite
🧊 soft
💡 idea lamp good_idea
🧢 hat
🏊 swim
🛹 skateboard
🏂 snowboard
🥋 karate
🇮🇱 israel jerusalem
🇬🇧 england
🇲🇽 mexico
🇷🇺 russia
🇪🇹 ethiopia
🇵🇪 peru
👋 hello hi goodbye good_morning
👨 man dad he
👩 woman mom she
👵 grandma
👴 grandpa
✋ hand
🖊️ pen
📄 page test
📦 box
🪟 window
🍟 chips
🆔 id_card card
🔢 zero one two three four five six seven eight nine ten eleven twelve`.split('\n')){
 const [sign,...names]=row.split(' ')
 for(const name of names)icons[name]=sign
}
module.exports=(w)=>({tile:sheets.indexOf(w.id),icon:icons[w.id]||(/\?/.test(w.en)?'❓':/…/.test(w.en)?'💬':'🔤')})
