const state = {
    tableBar: JSON.parse( sessionStorage.getItem('tableBar') ) || [] ,
    inMenuId: sessionStorage.getItem('routerId') || '',
    pageLoading: false,
}

const mutations = {
    SET_TABLEBAR: (state, tableBar) => {
        let stateBar = state.tableBar
        let isSame = false
        for (let i = 0; i < stateBar.length; i++) {
            if ( stateBar[i].menuId == tableBar.menuId ) {
                isSame = true
            }
        }
        if ( !isSame ) {
            stateBar.push(tableBar)
        }
        state.tableBar = stateBar
        sessionStorage.setItem('tableBar', JSON.stringify(state.tableBar))
    },
    DEL_TABLEBAR: (state, tableBar) => {
        let stateBar = state.tableBar
        for (let i = 0; i < stateBar.length; i++) {
            if ( stateBar[i].menuId == tableBar.menuId ) {
                stateBar.splice(i, 1)
            }
        }
        state.tableBar = stateBar
        sessionStorage.setItem('tableBar', JSON.stringify(state.tableBar))
    },
    SET_PAGELOADING: (state, value) => {
        state.pageLoading = value
    }
}

const actions = {
    setTablebar({ commit }, tableBar) {
        commit('SET_TABLEBAR', tableBar)
    },
    delTablebar( {commit}, tableBar ) {
        commit('DEL_TABLEBAR', tableBar)
    },
    setPageLoading( {commit}, value ){
        commit('SET_PAGELOADING', value)
    }
}

export default {
    state,
    mutations,
    actions
}
